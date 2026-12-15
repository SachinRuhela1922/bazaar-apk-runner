// "Live Preview" companion app (built from the editor, installed once).
// Connect by typing the live link or scanning the editor's QR code; the app then renders the project
// with the real Flutter runtime and redraws on every change the editor makes.
//
// The builder copies this file to lib/live_main.dart and uses template/live/pubspec.yaml (adds the
// camera scanner), so normal app APKs never carry the scanner. Built with -t lib/live_main.dart.

import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'main.dart' show AppRoot;
import 'navbar.dart' show hexColor;
import 'topbar.dart' show UploadSource;

void main() => runApp(const LivePreviewApp());

const _brand = Color(0xFF2563EB);
const _lastKey = 'live.lastUrl';

class LivePreviewApp extends StatelessWidget {
  const LivePreviewApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'Live Preview',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: _brand), useMaterial3: true),
        home: const ConnectPage(),
      );
}

/// A live link: http(s)://host:port/l/<token>
class LiveLink {
  LiveLink(this.origin, this.token);
  final String origin;
  final String token;
  String get page => '$origin/l/$token';

  static LiveLink? parse(String raw) {
    var text = raw.trim();
    if (text.isEmpty) return null;
    if (!text.contains('://')) text = 'http://$text';
    final uri = Uri.tryParse(text);
    if (uri == null || !(uri.scheme == 'http' || uri.scheme == 'https') || uri.host.isEmpty) return null;
    final seg = uri.pathSegments;
    final i = seg.indexOf('l');
    if (i < 0 || i + 1 >= seg.length || !RegExp(r'^[A-Za-z0-9_-]{16,64}$').hasMatch(seg[i + 1])) return null;
    return LiveLink('${uri.scheme}://${uri.host}${uri.hasPort ? ':${uri.port}' : ''}', seg[i + 1]);
  }
}

class ConnectPage extends StatefulWidget {
  const ConnectPage({super.key});
  @override
  State<ConnectPage> createState() => _ConnectPageState();
}

class _ConnectPageState extends State<ConnectPage> {
  final field = TextEditingController();
  String? error;
  bool busy = false;

  @override
  void initState() {
    super.initState();
    SharedPreferences.getInstance().then((p) {
      final last = p.getString(_lastKey);
      if (last != null && mounted && field.text.isEmpty) setState(() => field.text = last);
    });
  }

  @override
  void dispose() {
    field.dispose();
    super.dispose();
  }

  Future<void> open(String raw) async {
    final link = LiveLink.parse(raw);
    if (link == null) {
      setState(() => error = 'That is not a live preview link. It looks like http://192.168.1.5:3002/l/…');
      return;
    }
    setState(() { error = null; busy = true; field.text = link.page; });
    (await SharedPreferences.getInstance()).setString(_lastKey, link.page);
    if (!mounted) return;
    setState(() => busy = false);
    await Navigator.of(context).push(MaterialPageRoute(builder: (_) => LiveView(link: link)));
  }

  Future<void> scan() async {
    final code = await Navigator.of(context).push<String>(MaterialPageRoute(builder: (_) => const ScanPage()));
    if (code != null) await open(code);
  }

  Future<void> paste() async {
    final data = await Clipboard.getData(Clipboard.kTextPlain);
    if (data?.text != null) setState(() => field.text = data!.text!.trim());
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 440),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, spacing: 16, children: [
                const Icon(Icons.phone_android, size: 56, color: _brand),
                Text('Live Preview', textAlign: TextAlign.center, style: t.headlineSmall?.copyWith(fontWeight: FontWeight.w700)),
                Text('See your app on this phone while you build it. In the editor click "Live on phone", then scan the code.',
                    textAlign: TextAlign.center, style: t.bodyMedium?.copyWith(color: Colors.black54)),
                FilledButton.icon(
                  onPressed: busy ? null : scan,
                  icon: const Icon(Icons.qr_code_scanner),
                  label: const Padding(padding: EdgeInsets.symmetric(vertical: 14), child: Text('Scan QR code')),
                ),
                Row(children: [
                  const Expanded(child: Divider()),
                  Padding(padding: const EdgeInsets.symmetric(horizontal: 8), child: Text('or enter the link', style: t.bodySmall)),
                  const Expanded(child: Divider()),
                ]),
                TextField(
                  controller: field,
                  keyboardType: TextInputType.url,
                  autocorrect: false,
                  textInputAction: TextInputAction.go,
                  onSubmitted: open,
                  decoration: InputDecoration(
                    labelText: 'Live link',
                    hintText: 'http://192.168.1.5:3002/l/…',
                    border: const OutlineInputBorder(),
                    errorText: error,
                    errorMaxLines: 3,
                    suffixIcon: IconButton(tooltip: 'Paste', icon: const Icon(Icons.content_paste), onPressed: paste),
                  ),
                ),
                OutlinedButton(
                  onPressed: busy ? null : () => open(field.text),
                  child: const Padding(padding: EdgeInsets.symmetric(vertical: 14), child: Text('Connect')),
                ),
                Text('The phone and the computer must be on the same Wi-Fi.', textAlign: TextAlign.center, style: t.bodySmall),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}

class ScanPage extends StatefulWidget {
  const ScanPage({super.key});
  @override
  State<ScanPage> createState() => _ScanPageState();
}

class _ScanPageState extends State<ScanPage> {
  final controller = MobileScannerController(formats: const [BarcodeFormat.qrCode]);
  bool done = false;
  String? hint;

  @override
  void dispose() {
    controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        title: const Text('Scan the editor\'s code'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
        actions: [IconButton(tooltip: 'Torch', icon: const Icon(Icons.flashlight_on_outlined), onPressed: controller.toggleTorch)],
      ),
      body: Stack(children: [
        MobileScanner(
          controller: controller,
          onDetect: (capture) {
            if (done) return;
            for (final b in capture.barcodes) {
              final v = b.rawValue;
              if (v == null) continue;
              if (LiveLink.parse(v) != null) {
                done = true;
                Navigator.of(context).pop(v);
                return;
              }
              setState(() => hint = 'That code is not a live preview link.');
            }
          },
          errorBuilder: (context, e) => Center(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Text(
                e.errorCode == MobileScannerErrorCode.permissionDenied
                    ? 'Camera permission is off. Allow it in Settings, or go back and type the link.'
                    : 'Camera could not start: ${e.errorCode.name}',
                textAlign: TextAlign.center,
                style: const TextStyle(color: Colors.white),
              ),
            ),
          ),
        ),
        Center(
          child: Container(
            width: 240,
            height: 240,
            decoration: BoxDecoration(border: Border.all(color: Colors.white, width: 3), borderRadius: BorderRadius.circular(20)),
          ),
        ),
        if (hint != null)
          Positioned(
            left: 16,
            right: 16,
            bottom: 32,
            child: Text(hint!, textAlign: TextAlign.center, style: const TextStyle(color: Colors.white, fontSize: 15)),
          ),
      ]),
    );
  }
}

/// Connects to the live server (server-sent events) and shows the app.
class LiveView extends StatefulWidget {
  const LiveView({super.key, required this.link});
  final LiveLink link;
  @override
  State<LiveView> createState() => _LiveViewState();
}

class _LiveViewState extends State<LiveView> {
  final client = HttpClient()..connectionTimeout = const Duration(seconds: 6);
  Map<String, dynamic>? app;
  int version = 0;
  String status = 'connecting'; // connecting | live | offline | ended | error
  String? problem;
  String? screen;
  int? focusSeq;
  bool flash = false;
  bool disposed = false;
  HttpClientResponse? stream;
  StreamSubscription<String>? sub;
  Timer? retry;
  int failures = 0;

  @override
  void initState() {
    super.initState();
    UploadSource.networkBase = widget.link.origin;
    connect();
  }

  @override
  void dispose() {
    disposed = true;
    retry?.cancel();
    sub?.cancel();
    client.close(force: true);
    UploadSource.networkBase = null;
    super.dispose();
  }

  Future<void> connect() async {
    retry?.cancel();
    if (disposed) return;
    try {
      final req = await client.getUrl(Uri.parse('${widget.link.page}/events'));
      req.headers.set(HttpHeaders.acceptHeader, 'text/event-stream');
      final res = await req.close();
      if (res.statusCode == 404) {
        await res.drain<void>();
        if (mounted) setState(() => status = 'ended');
        return;
      }
      if (res.statusCode != 200) {
        await res.drain<void>();
        throw HttpException('Server answered ${res.statusCode}');
      }
      stream = res;
      failures = 0;
      if (mounted) setState(() => status = 'live');
      var event = 'message';
      final data = StringBuffer();
      sub = res.transform(utf8.decoder).transform(const LineSplitter()).listen((line) {
        if (line.isEmpty) {
          if (data.isNotEmpty) handle(event, data.toString());
          event = 'message';
          data.clear();
        } else if (line.startsWith('event:')) {
          event = line.substring(6).trim();
        } else if (line.startsWith('data:')) {
          if (data.isNotEmpty) data.write('\n');
          data.write(line.substring(5).trimLeft());
        }
      }, onDone: lost, onError: (_) => lost(), cancelOnError: true);
    } catch (_) {
      lost();
    }
  }

  void lost() {
    if (disposed || status == 'ended') return;
    failures++;
    if (mounted) setState(() => status = 'offline');
    retry = Timer(Duration(seconds: failures < 5 ? 2 : 5), connect);
  }

  void handle(String event, String raw) {
    if (!mounted) return;
    switch (event) {
      case 'update':
        final data = jsonDecode(raw) as Map<String, dynamic>;
        final schema = (data['schema'] as Map).cast<String, dynamic>();
        final focus = data['focus'];
        String? nextScreen = screen;
        if (focus is Map && focus['seq'] is int && focus['seq'] != focusSeq) {
          focusSeq = focus['seq'] as int;
          nextScreen = focus['screen'] as String?;
        }
        setState(() {
          app = {'name': data['name'] ?? 'App', ...schema, 'uploads': data['uploads'] ?? {}};
          version++;
          screen = nextScreen;
          problem = null;
          status = 'live';
          flash = version > 1;
        });
        if (version > 1) {
          HapticFeedback.selectionClick();
          Future.delayed(const Duration(milliseconds: 500), () { if (mounted) setState(() => flash = false); });
        }
        break;
      case 'problem':
        setState(() => problem = (jsonDecode(raw) as Map)['message'] as String?);
        break;
      case 'ended':
        setState(() => status = 'ended');
        sub?.cancel();
        break;
    }
  }

  @override
  Widget build(BuildContext context) {
    if (status == 'ended') {
      return _Message(
        icon: Icons.link_off,
        title: 'Live preview stopped',
        text: 'Start "Live on phone" in the editor again and scan the new code.',
        action: FilledButton(onPressed: () => Navigator.of(context).pop(), child: const Text('Back')),
      );
    }
    final data = app;
    if (data == null) {
      return _Message(
        icon: status == 'offline' ? Icons.wifi_off : null,
        title: status == 'offline' ? 'Can\'t reach the computer' : 'Connecting…',
        text: status == 'offline'
            ? 'Check that this phone is on the same Wi-Fi as the computer and the editor is open. Trying again…'
            : widget.link.origin,
        action: TextButton(onPressed: () => Navigator.of(context).pop(), child: const Text('Cancel')),
      );
    }
    final primary = hexColor((data['theme'] as Map?)?['primary'], Colors.blue);
    return Stack(children: [
      Theme(
        data: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: primary, primary: primary), useMaterial3: true),
        child: AppRoot(
          key: ValueKey(version), // new config from the editor: rebuild, staying on the same screen
          app: data,
          primary: primary,
          initialScreen: screen,
          onScreen: (id) => screen = id,
        ),
      ),
      Positioned(
        right: 10,
        bottom: 10 + MediaQuery.paddingOf(context).bottom,
        child: GestureDetector(
          onLongPress: () => Navigator.of(context).pop(),
          child: Semantics(
            label: status == 'live' ? 'Live. Long press to disconnect' : 'Reconnecting',
            child: AnimatedScale(
              scale: flash ? 1.15 : 1,
              duration: const Duration(milliseconds: 200),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                decoration: BoxDecoration(color: const Color(0xC70F172A), borderRadius: BorderRadius.circular(99)),
                child: Row(mainAxisSize: MainAxisSize.min, spacing: 6, children: [
                  Container(
                    width: 8,
                    height: 8,
                    decoration: BoxDecoration(
                      color: status == 'live' ? const Color(0xFF22C55E) : const Color(0xFFF59E0B),
                      shape: BoxShape.circle,
                    ),
                  ),
                  Text(status == 'live' ? 'Live' : 'Reconnecting…',
                      style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w600, decoration: TextDecoration.none)),
                ]),
              ),
            ),
          ),
        ),
      ),
      if (problem != null)
        Positioned(
          left: 10,
          right: 10,
          top: 10 + MediaQuery.paddingOf(context).top,
          child: Material(
            color: const Color(0xFFFEF2F2),
            borderRadius: BorderRadius.circular(10),
            child: Padding(
              padding: const EdgeInsets.all(10),
              child: Text('Showing the last working version. $problem', style: const TextStyle(color: Color(0xFF991B1B), fontSize: 13)),
            ),
          ),
        ),
    ]);
  }
}

class _Message extends StatelessWidget {
  const _Message({required this.title, required this.text, this.icon, this.action});
  final String title, text;
  final IconData? icon;
  final Widget? action;

  @override
  Widget build(BuildContext context) => Scaffold(
        body: SafeArea(
          child: Center(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(mainAxisSize: MainAxisSize.min, spacing: 12, children: [
                icon != null ? Icon(icon, size: 48, color: Colors.black45) : const CircularProgressIndicator(),
                Text(title, textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleLarge),
                Text(text, textAlign: TextAlign.center, style: const TextStyle(color: Colors.black54)),
                if (action != null) action!,
              ]),
            ),
          ),
        ),
      );
}
