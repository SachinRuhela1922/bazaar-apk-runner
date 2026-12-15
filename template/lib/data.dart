// The connected database: login token, the form fields on screen, the custom APIs, and run / login / signup / logout.
// The app only talks to the builder's server (app.json "api"); database keys are never in the app.
// Mirrors web/src/appdata.js.
import 'dart:convert';
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

const dataActions = {'save', 'login', 'signup', 'logout', 'forgot', 'reset'};

class FormFieldHandle {
  FormFieldHandle(this.name);
  final String name;
  Object value = '';
  String? Function() check = () => null;
}

/// The row tapped in a list, being edited on [screen].
class PickedRow {
  const PickedRow(this.screen, this.table, this.row);
  final String screen;
  final String table;
  final Map<String, dynamic> row;
}

String _slug(Object? v) {
  var s = '${v ?? ''}'.toLowerCase().replaceAll(RegExp(r'[^a-z0-9]+'), '_').replaceAll(RegExp(r'^_+|_+$'), '');
  if (s.length > 30) s = s.substring(0, 30);
  return s;
}

/// The name a text input is saved under.
String fieldName(Map<String, dynamic> p) {
  final field = _slug(p['field']);
  if (field.isNotEmpty) return field;
  final kb = p['keyboard'];
  if (kb == 'email' || kb == 'password') return kb as String;
  final label = _slug(p['label']);
  return label.isNotEmpty ? label : (kb == 'phone' ? 'phone' : '');
}

/// Dropdowns, switches, checkboxes and dates are saved only when a field is chosen.
String boundName(Object? field) => _slug(field);

class DataResult {
  const DataResult(this.ok, this.message, {this.back = false, this.stay = false, this.open});
  final String? open; // a web page the logic asked to open, like a payment page
  final bool ok;
  final String message;
  final bool back; // the edited row is done: return to the list
  final bool stay; // nothing to navigate: stay on this screen
}

class AppData extends ChangeNotifier {
  AppData._();
  static final instance = AppData._();

  String appId = '';
  String baseUrl = '';
  List<Map<String, dynamic>> apis = const [];
  String _apiKey = '';
  String _token = '';
  bool _busy = false;
  int version = 0; // bumps on login, logout and changes so lists refresh
  int formVersion = 0; // bumps when the fields should empty themselves
  final Map<String, FormFieldHandle> fields = {};
  final typed = ValueNotifier<int>(0); // a field changed: filtered lists reload
  PickedRow? picked;
  String _armed = ''; // row waiting for the second "delete" tap
  DateTime _armedAt = DateTime(0);

  bool get hasBackend => appId.isNotEmpty && baseUrl.isNotEmpty;
  bool get loggedIn => _token.isNotEmpty;
  String get _tokenKey => 'appdata.token.$appId';
  String get _roleKey => 'appdata.role.$appId';

  String _role = '';
  Map<String, String> screenRoles = const {}; // screen id -> the role that may open it

  /// Screens with a role open only for that role (and admin). The server still checks every API itself.
  bool mayOpen(String screenId) {
    final need = screenRoles[screenId];
    if (need == null || !hasBackend) return true;
    final role = loggedIn ? (_role.isEmpty ? 'user' : _role) : '';
    return role == need || role == 'admin';
  }

  Future<void> _setRole(Object? role) async {
    _role = '${role ?? 'user'}';
    await (await SharedPreferences.getInstance()).setString(_roleKey, _role);
  }

  /// The role may have been changed in the editor since this login.
  Future<void> _refreshUser() async {
    if (!hasBackend || !loggedIn) return;
    try {
      final res = await _call('/auth/me');
      final role = ((res as Map)['user'] as Map)['role'];
      if ('$role' != _role) {
        await _setRole(role);
        _changed();
      }
    } on DataError {
      // offline: keep the role from the last login
    }
  }

  Future<void> configure(Object? api) async {
    final map = api is Map ? api : const {};
    final id = '${map['appId'] ?? ''}', url = '${map['url'] ?? ''}';
    final key = '$id|$url|${jsonEncode(map['apis'] ?? const [])}';
    if (key == _apiKey) return;
    _apiKey = key;
    appId = id;
    baseUrl = url;
    apis = (map['apis'] as List? ?? const []).whereType<Map>().map((e) => e.cast<String, dynamic>()).toList();
    final prefs = id.isEmpty ? null : await SharedPreferences.getInstance();
    _token = prefs?.getString(_tokenKey) ?? '';
    _role = prefs?.getString(_roleKey) ?? '';
    _changed();
    _refreshUser(); // not awaited: the first screen does not wait for the network
  }

  /// An API by name; a table name means that table's first API of the wanted kind.
  Map<String, dynamic>? apiFor(String name, String op) {
    for (final a in apis) {
      if (a['name'] == name) return a;
    }
    for (final a in apis) {
      if (a['table'] == name && a['op'] == op) return a;
    }
    return null;
  }

  /// Puts the tapped row's values where a text or image says {{column}}.
  String fill(String s) => s.replaceAllMapped(RegExp(r'\{\{\s*([a-z0-9_]+)\s*\}\}'), (m) => '${picked?.row[m[1]] ?? ''}');

  /// A picked row belongs to one screen only.
  void setScreen(String id) {
    if (picked != null && picked!.screen != id) picked = null;
  }

  /// What a form widget starts with: what was typed, else the picked row's value.
  Object? startValue(String name) => name.isEmpty ? null : (fields[name]?.value ?? picked?.row[name]);

  void put(String name, Object value, [String? Function()? check]) {
    if (name.isEmpty) return;
    final handle = fields.putIfAbsent(name, () => FormFieldHandle(name));
    final changed = handle.value != value;
    handle.value = value;
    if (check != null) handle.check = check;
    if (changed) typed.value++;
  }

  void _changed() {
    version++;
    notifyListeners();
  }

  /// Forgets what was typed (new screen, or after saving).
  void clearForm() {
    fields.clear();
    formVersion++;
  }

  Future<void> _setToken(String token) async {
    _token = token;
    final prefs = await SharedPreferences.getInstance();
    token.isEmpty ? await prefs.remove(_tokenKey) : await prefs.setString(_tokenKey, token);
  }

  Future<dynamic> _call(String path, {String method = 'GET', Map<String, dynamic>? body}) async {
    final client = HttpClient()..connectionTimeout = const Duration(seconds: 8);
    int status;
    String text;
    try {
      final req = await client.openUrl(method, Uri.parse('$baseUrl/app-api/${Uri.encodeComponent(appId)}$path'));
      if (_token.isNotEmpty) req.headers.set(HttpHeaders.authorizationHeader, 'Bearer $_token');
      if (body != null) {
        req.headers.contentType = ContentType.json;
        req.add(utf8.encode(jsonEncode(body)));
      }
      final res = await req.close().timeout(const Duration(seconds: 20));
      status = res.statusCode;
      text = await res.transform(utf8.decoder).join().timeout(const Duration(seconds: 20));
    } catch (_) {
      throw const DataError("Can't reach the server. Check your internet.");
    } finally {
      client.close();
    }
    dynamic data;
    try {
      data = text.isEmpty ? null : jsonDecode(text);
    } catch (_) {
      data = null;
    }
    if (status >= 300) {
      if (status == 401 && !path.startsWith('/auth/') && _token.isNotEmpty) {
        await _setToken(''); // the login expired
        _changed();
      }
      throw DataError((data is Map ? data['error'] as String? : null) ?? 'Request failed ($status)');
    }
    return data;
  }

  /// Uploaded photos come as server paths; give them this app's server address.
  String absolute(String url) => url.startsWith('/app-api/') ? '$baseUrl$url' : url;

  /// Sends a photo to the server and returns its address.
  Future<String> upload(Uint8List bytes) async {
    final client = HttpClient()..connectionTimeout = const Duration(seconds: 8);
    int status;
    dynamic data;
    try {
      final req = await client.postUrl(Uri.parse('$baseUrl/app-api/${Uri.encodeComponent(appId)}/upload'));
      if (_token.isNotEmpty) req.headers.set(HttpHeaders.authorizationHeader, 'Bearer $_token');
      req.headers.contentType = ContentType.binary;
      req.contentLength = bytes.length;
      req.add(bytes);
      final res = await req.close().timeout(const Duration(seconds: 60));
      status = res.statusCode;
      data = jsonDecode(await res.transform(utf8.decoder).join().timeout(const Duration(seconds: 20)));
    } catch (_) {
      throw const DataError("Couldn't upload the photo. Check your internet.");
    } finally {
      client.close();
    }
    if (status >= 300) throw DataError((data is Map ? data['error'] as String? : null) ?? 'Upload failed ($status)');
    return absolute('${(data as Map)['url']}');
  }

  String _path(String name, [String? id]) => '/call/${Uri.encodeComponent(name)}${id == null ? '' : '/${Uri.encodeComponent(id)}'}';

  Future<List<Map<String, dynamic>>> list(String name, Map<String, String> params) async => (await page(name, params)).items;

  Future<({List<Map<String, dynamic>> items, bool more, int? total})> page(String name, Map<String, String> params) async {
    final data = await _call('${_path(name)}?${Uri(queryParameters: params).query}') as Map?;
    final items = (data?['items'] as List? ?? const [])
        .whereType<Map>()
        .map((e) => <String, dynamic>{for (final x in e.entries) '${x.key}': x.value is String ? absolute(x.value as String) : x.value})
        .toList();
    return (items: items, more: data?['more'] == true, total: (data?['total'] as num?)?.toInt());
  }

  /// True on the second tap on the same delete within a few seconds.
  bool confirmed(String key) {
    final now = DateTime.now();
    final again = _armed == key && now.difference(_armedAt).inSeconds < 4;
    _armed = again ? '' : key;
    _armedAt = now;
    return again;
  }

  Future<void> remove(String name, String id) async {
    await _call(_path(name, id), method: 'DELETE');
    if (picked?.row['id'] == id) picked = null;
    _changed();
  }

  /// Runs an API / login / signup / logout tap. Null while an earlier one is still running.
  Future<DataResult?> run(Map<String, dynamic> a) async {
    if (_busy) return null;
    if (!hasBackend) return const DataResult(false, 'This app has no database connected');
    final type = a['type'] as String;
    if (type == 'logout') {
      _busy = true;
      await _setToken('');
      picked = null;
      clearForm();
      _changed();
      _busy = false;
      return const DataResult(true, 'Logged out');
    }
    final api = type == 'save' ? apiFor('${a['value']}', 'create') : null;
    if (type == 'save' && api == null) return DataResult(false, 'API "${a['value']}" was not found');
    final op = api?['op'];
    final changing = op == 'update' || op == 'delete';
    final row = picked;
    if (changing && (row == null || row.table != api!['table'])) return const DataResult(false, 'Open this screen by tapping an item in a list');
    if (op == 'delete' && !confirmed('${row!.row['id']}')) return const DataResult(false, 'Tap again to delete');
    final form = <String, dynamic>{};
    if (type == 'forgot') {
      final email = fields['email']?.value ?? '';
      if ('$email'.isEmpty) return const DataResult(false, 'Type your email first');
      form['email'] = email;
    } else if (op != 'delete') {
      for (final f in fields.values) {
        final error = f.check();
        if (error != null) return DataResult(false, '${f.name}: $error');
        form[f.name] = f.value;
      }
    }
    // "Add to cart" on a product's screen: the link to that product fills itself.
    if (op == 'create' && row != null) {
      (api!['linkTo'] as Map? ?? const {}).forEach((field, table) {
        if (table == row.table && '${form[field] ?? ''}'.isEmpty) form['$field'] = row.row['id'];
      });
    }
    // Custom logic opened from a list: an input called id (or <table>_id) gets the tapped row.
    if (op == 'flow' && row != null) {
      for (final name in (api!['inputs'] as List? ?? const [])) {
        if ((name == 'id' || name == '${row.table}_id') && '${form[name] ?? ''}'.isEmpty) form['$name'] = row.row['id'];
      }
    }
    _busy = true;
    var answer = '';
    String? open;
    try {
      if (type == 'forgot') {
        await _call('/auth/forgot', method: 'POST', body: form);
        return const DataResult(true, 'If that email has an account, a code is on its way', stay: true);
      }
      if (api == null) {
        final res = await _call('/auth/$type', method: 'POST', body: form);
        await _setToken('${(res as Map)['token']}');
        await _setRole((res['user'] as Map?)?['role']);
      } else {
        final name = '${api['name']}';
        switch (op) {
          case 'flow':
            final res = await _call(_path(name), method: 'POST', body: form);
            answer = '${(res as Map?)?['message'] ?? ''}';
            if (answer.isEmpty) answer = 'Done';
            if (res?['pay_status'] != null && picked != null) picked!.row['pay_status'] = res!['pay_status'];
            final link = '${res?['open'] ?? ''}';
            if (link.startsWith('https://')) open = link;
          case 'create':
            await _call(_path(name), method: 'POST', body: form);
          case 'update':
            await _call(_path(name, '${row!.row['id']}'), method: 'PUT', body: form);
          case 'delete':
            await _call(_path(name, '${row!.row['id']}'), method: 'DELETE');
          default:
            return const DataResult(false, 'Buttons can run add, update, delete and logic APIs');
        }
      }
      if (changing) {
        picked = null;
      } else {
        clearForm();
      }
      _changed();
      final message = answer.isNotEmpty ? answer : switch (op) { 'create' => 'Saved', 'update' => 'Updated', 'delete' => 'Deleted', _ => type == 'signup' ? 'Account created' : (type == 'reset' ? 'Password changed' : 'Logged in') };
      return DataResult(true, message, back: changing, open: open);
    } on DataError catch (e) {
      return DataResult(false, e.message);
    } finally {
      _busy = false;
    }
  }
}

class DataError implements Exception {
  const DataError(this.message);
  final String message;
}
