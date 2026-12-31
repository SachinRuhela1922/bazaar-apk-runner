// The community apps (shared/clubKinds.js): tournament, team, video channel and gamer friends. What is shared
// lives on the server; the guides are inside the app. Mirrors web/src/ClubLeaves.jsx.
part of 'leaves.dart';

const _cbPop = [Color(0xFF4F46E5), Color(0xFFDB2777), Color(0xFF0F766E), Color(0xFFD97706)];

class _Club extends StatefulWidget {
  const _Club({super.key, required this.env, required this.kind, required this.design, required this.color, required this.place});
  final LeafEnv env;
  final _TlRow kind, design;
  final Color color;
  final String place;
  @override
  State<_Club> createState() => _ClubState();
}

class _ClubState extends State<_Club> with _TlSkin<_Club> {
  @override
  _TlRow get kind => widget.kind;
  @override
  _TlRow get d => widget.design;
  @override
  Color get color => widget.color;
  @override
  String get place => widget.place.isEmpty ? _str(kind['name']) : widget.place;

  _TlRow get club => (kind['club'] as Map).cast<String, dynamic>();
  List<_TlRow> get parts => [for (final p in club['parts'] as List) (p as Map).cast<String, dynamic>()];
  _TlRow partOf(String id) => parts.firstWhere((p) => p['id'] == id);
  String get look => _str(d['id']);

  _TlRow? me, open, form;
  String armed = '';

  /// True on the second tap within a few seconds.
  bool sure(String key) {
    if (armed == key) {
      armed = '';
      return true;
    }
    armed = key;
    setState(() => note = 'Tap again to delete');
    Future.delayed(const Duration(seconds: 4), () {
      if (armed == key) armed = '';
    });
    return false;
  }

  void copy(String value) {
    Clipboard.setData(ClipboardData(text: value));
    setState(() => note = 'Copied');
  }
  final lists = <String, List<_TlRow>>{};
  final marked = <String>{};
  List<_TlRow> members = [];
  String tab = '', note = '';
  bool busy = false, asked = false;
  int guideOpen = -1;

  bool get online => AppData.instance.hasBackend && AppData.instance.loggedIn;
  bool get admin => me?['role'] == 'admin';
  bool get inside => admin || me?['status'] == 'Live';

  @override
  void initState() {
    super.initState();
    tab = _str(parts.first['id']);
    AppData.instance.addListener(changed);
    changed();
  }

  @override
  void dispose() {
    AppData.instance.removeListener(changed);
    for (final c in boxes.values) {
      c.dispose();
    }
    super.dispose();
  }

  void changed() {
    if (online && !asked) {
      asked = true;
      run(() async {
        final res = await AppData.instance.api('club_me', method: 'POST', body: {}, quiet: true) as Map;
        me = (res['me'] as Map).cast<String, dynamic>();
        if (inside) await load();
      });
    } else if (!online && asked) {
      asked = false;
      me = open = form = null;
      lists.clear();
      if (mounted) setState(() {});
    }
  }

  Future<void> _queue = Future.value();
  int _waiting = 0;

  /// One request after another, so switching tabs while something loads never loses the new tab.
  Future<void> run(Future<void> Function() job) {
    _waiting++;
    busy = true;
    if (mounted) setState(() {});
    return _queue = _queue.then((_) async {
      try {
        await job();
        note = '';
      } catch (e) {
        note = '$e'.replaceFirst('Exception: ', '');
      }
      busy = --_waiting > 0;
      if (mounted) setState(() {});
    });
  }

  /// The open tab, and what lives inside the opened row.
  Future<void> load() async {
    final wanted = <String>{
      if (tab == 'members') '' else if (tab != 'guide') tab,
      if (open != null)
        for (final p in parts)
          if (p['parent'] == open!['kind']) _str(p['id']),
    }..remove('');
    for (final id in wanted) {
      final res = await AppData.instance.api('club_list', method: 'POST', body: {'kind': id}, quiet: true) as Map;
      List<_TlRow> read(Object? x) => [for (final r in x as List? ?? const []) (r as Map).cast<String, dynamic>()];
      final items = read(res['items']);
      final have = {for (final r in items) r['id']};
      lists[id] = [...items, ...read(res['waiting']).where((r) => !have.contains(r['id']))];
      marked
        ..clear()
        ..addAll(read(res['marks']).map((m) => _str(m['entry'])));
    }
    if (tab == 'members') {
      final res = await AppData.instance.api('club_members', method: 'POST', body: {}, quiet: true) as Map;
      members = [for (final r in res['items'] as List? ?? const []) (r as Map).cast<String, dynamic>()];
    }
  }

  void go(String next) {
    tab = next;
    open = form = null;
    guideOpen = -1;
    setState(() {});
    if (inside) run(load);
  }

  Future<void> send(String api, Map<String, dynamic> body) => run(() async {
        await AppData.instance.api(api, method: 'POST', body: body, quiet: true);
        if (api == 'club_remove' && open?['id'] == body['id']) open = null;
        await load();
        if (open != null) open = [for (final l in lists.values) ...l].where((r) => r['id'] == open!['id']).firstOrNull ?? open;
      });

  List<_TlRow> rowsOf(String id, [String? parent]) => [for (final r in lists[id] ?? const <_TlRow>[]) if (parent == null || r['parent'] == parent) r];

  Widget one(String value, {double size = 13.5, FontWeight weight = FontWeight.w500, Color? tint, int lines = 1, bool title = false}) =>
      Text(value, maxLines: lines, overflow: TextOverflow.ellipsis, style: style(size, weight: weight, color: tint, title: title));

  String heading(_TlRow r) => r['kind'] == 'match' ? '${r['title']} vs ${r['extra']}' : _str(r['title']).isEmpty ? _str(r['body']) : _str(r['title']);
  String sub(_TlRow r) {
    final likes = _n(r['likes']).round();
    final mark = _str(partOf(_str(r['kind']))['mark']);
    return [
      if (r['kind'] == 'match') ...[_tlNice(r['day']), _str(r['link'])] else if (r['kind'] == 'gear') ...['Qty ${_str(r['num']).isEmpty ? '1' : r['num']}', _str(r['extra'])] else ...[_str(r['extra']), _tlNice(r['day'])],
      if (const ['video', 'call', 'world', 'group'].contains(r['kind'])) _str(r['who']),
      if (mark.isNotEmpty && likes > 0) '$likes ${mark == 'Join' ? 'joined' : mark == 'I am in' ? 'in' : mark == 'Done' ? 'done' : 'likes'}',
      if (r['status'] == 'Waiting') 'Waiting for approval',
    ].where((x) => x.isNotEmpty).join('  ·  ');
  }

  bool scored(_TlRow r) => _str(r['num']).isNotEmpty && _str(r['num2']).isNotEmpty;
  Widget? trail(_TlRow r) => r['kind'] == 'match' && scored(r) ? Text('${r['num']} : ${r['num2']}', style: style(17, weight: FontWeight.w900, color: tone)) : null;

  Widget cover(_TlRow r, double height) {
    final url = _str(r['photo']);
    final plain = Container(
      height: height,
      decoration: BoxDecoration(gradient: LinearGradient(colors: [color, deep], begin: Alignment.topLeft, end: Alignment.bottomRight)),
      child: const Center(child: Icon(Icons.play_circle_fill, size: 38, color: Colors.white)),
    );
    return ClipRRect(
      borderRadius: BorderRadius.circular(math.min(radius, 14)),
      child: url.startsWith('http') ? Image.network(url, height: height, width: double.infinity, fit: BoxFit.cover, errorBuilder: (context, error, stack) => plain) : plain,
    );
  }

  void show(_TlRow r) {
    open = r;
    setState(() {});
    run(load);
  }

  // ---- the five ways to show a list ----

  Widget listOf(List<_TlRow> rows) {
    if (rows.isEmpty) return empty('Nothing here yet');
    bool pictured(_TlRow r) => r['kind'] == 'video';
    Widget words(_TlRow r, {double size = 14.5, Color? tint, Color? soft_}) => Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
          one(heading(r), size: size, weight: FontWeight.w800, tint: tint, lines: 2, title: true),
          if (sub(r).isNotEmpty) one(sub(r), size: 11.5, tint: soft_ ?? mut, lines: 2),
          if (_str(r['body']).isNotEmpty && _str(r['title']).isNotEmpty && const ['notice', 'call', 'duty'].contains(r['kind'])) one(_str(r['body']), size: 12, tint: soft_ ?? mut, lines: 3),
        ]);
    Widget line(_TlRow r, Widget lead) => Row(children: [lead, const SizedBox(width: 11), Expanded(child: words(r)), if (trail(r) != null) ...[const SizedBox(width: 8), trail(r)!]]);
    Widget disc(_TlRow r) => Container(
          width: 42,
          height: 42,
          alignment: Alignment.center,
          decoration: BoxDecoration(color: soft, borderRadius: BorderRadius.circular(math.min(radius, 14))),
          child: Text(heading(r).characters.take(1).toString().toUpperCase(), style: style(16, weight: FontWeight.w900, color: tone)),
        );
    switch (look) {
      case 'mono':
        return col([
          for (final (i, r) in rows.indexed)
            InkWell(
              onTap: () => show(r),
              child: Container(
                padding: const EdgeInsets.symmetric(vertical: 12),
                decoration: BoxDecoration(border: Border(bottom: BorderSide(color: line_))),
                child: line(r, SizedBox(width: 30, child: Text('${i + 1}'.padLeft(2, '0'), style: style(13, weight: FontWeight.w900, color: mut)))),
              ),
            ),
        ], gap: 0);
      case 'midnight':
        return LayoutBuilder(builder: (context, b) {
          final wide = rows.first['kind'] == 'match' || rows.first['kind'] == 'notice' ? b.maxWidth : (b.maxWidth - 10) / 2;
          return Wrap(spacing: 10, runSpacing: 10, children: [
            for (final r in rows)
              SizedBox(
                width: wide,
                child: box(col([if (pictured(r)) cover(r, 84), words(r, size: 13.5), if (trail(r) != null) trail(r)!], gap: 8), onTap: () => show(r)),
              ),
          ]);
        });
      case 'paper':
        final lead = rows.first;
        return col([
          box(col([
            if (pictured(lead)) cover(lead, 150),
            one(heading(lead), size: 22, weight: FontWeight.w800, lines: 3, title: true),
            if (sub(lead).isNotEmpty) muted(sub(lead)),
            if (_str(lead['body']).isNotEmpty) one(_str(lead['body']), size: 12.5, lines: 3),
            if (trail(lead) != null) trail(lead)!,
          ], gap: 7), onTap: () => show(lead)),
          for (final r in rows.skip(1))
            InkWell(
              onTap: () => show(r),
              child: Container(
                padding: const EdgeInsets.symmetric(vertical: 10),
                decoration: BoxDecoration(border: Border(bottom: BorderSide(color: line_))),
                child: Row(children: [
                  Expanded(child: words(r)),
                  if (pictured(r)) ...[const SizedBox(width: 10), SizedBox(width: 86, child: cover(r, 62))],
                  if (trail(r) != null) ...[const SizedBox(width: 8), trail(r)!],
                ]),
              ),
            ),
        ], gap: 6);
      case 'pop':
        return col([
          for (final (i, r) in rows.indexed)
            InkWell(
              onTap: () => show(r),
              child: Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(color: _cbPop[i % _cbPop.length], borderRadius: BorderRadius.circular(radius), border: Border.all(color: ink, width: 2), boxShadow: [BoxShadow(color: ink, offset: const Offset(4, 4))]),
                child: col([
                  if (pictured(r)) cover(r, 120),
                  Row(children: [
                    Expanded(child: words(r, tint: Colors.white, soft_: Colors.white.withValues(alpha: .85))),
                    if (r['kind'] == 'match' && scored(r)) Text('${r['num']} : ${r['num2']}', style: style(18, weight: FontWeight.w900, color: Colors.white)),
                  ]),
                ], gap: 9),
              ),
            ),
        ], gap: 12);
      default:
        return col([
          for (final r in rows)
            box(pictured(r) ? col([cover(r, 140), words(r)], gap: 9) : line(r, disc(r)), onTap: () => show(r)),
        ], gap: 10);
    }
  }

  Color get line_ => _kdHex(d['line']);

  Widget header() {
    final title_ = _str(club['head']), about = _str(club['about']);
    switch (look) {
      case 'mono':
        return col([one(place.toUpperCase(), size: 11.5, weight: FontWeight.w900, tint: mut), one(title_, size: 30, weight: FontWeight.w900, lines: 2), Container(height: 3, width: 56, color: color)], gap: 6);
      case 'paper':
        return col([
          Container(height: 3, color: ink),
          Center(child: one(place, size: 28, weight: FontWeight.w800, title: true)),
          Center(child: one(about, size: 11.5, tint: mut, lines: 2)),
          Container(height: 1, color: ink),
        ], gap: 5);
      case 'midnight':
        return box(Row(children: [
          Container(width: 48, height: 48, decoration: BoxDecoration(shape: BoxShape.circle, color: color, boxShadow: [BoxShadow(color: color, blurRadius: 22)]), child: Icon(_tlIcons[_str(kind['icon'])], color: Colors.white)),
          const SizedBox(width: 14),
          Expanded(child: col([one(place, size: 18, weight: FontWeight.w900), one(title_, size: 12, tint: tone, lines: 2)], gap: 2)),
        ]));
      default:
        return Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(radius + 4),
            gradient: look == 'pop' ? null : LinearGradient(colors: [color, deep], begin: Alignment.topLeft, end: Alignment.bottomRight),
            color: look == 'pop' ? color : null,
            border: look == 'pop' ? Border.all(color: ink, width: 2.5) : null,
            boxShadow: look == 'pop' ? [BoxShadow(color: ink, offset: const Offset(5, 5))] : null,
          ),
          child: Row(children: [
            Expanded(child: col([one(place, size: 12.5, weight: FontWeight.w700, tint: Colors.white70), one(title_, size: 22, weight: FontWeight.w900, tint: Colors.white, lines: 2), one(about, size: 12, tint: Colors.white, lines: 3)], gap: 4)),
            const SizedBox(width: 10),
            Icon(_tlIcons[_str(kind['icon'])], size: 46, color: Colors.white.withValues(alpha: .85)),
          ]),
        );
    }
  }

  // ---- adding and editing ----

  void edit(String id, {String parent = '', _TlRow? row}) {
    for (final f in partOf(id)['fields'] as List) {
      final key = _str((f as Map)['key']);
      ctl('cb $key').text = _str(row?[key]);
    }
    form = {'kind': id, 'parent': row?['parent'] ?? parent, 'id': row?['id'] ?? ''};
    setState(() {});
  }

  List<Widget> formView() {
    final p = partOf(_str(form!['kind']));
    final teams = rowsOf('team', _str(form!['parent'])).map((t) => _str(t['title'])).toList();
    return [
      Row(children: [
        IconButton(onPressed: () => setState(() => form = null), icon: Icon(Icons.close, color: ink)),
        Expanded(child: one('${form!['id'] == '' ? 'New' : 'Edit'} ${p['one']}', size: 18, weight: FontWeight.w800, title: true)),
      ]),
      box(col([
        for (final f in (p['fields'] as List).cast<Map>())
          if (f['type'] == 'team' && teams.isNotEmpty) ...[
            muted(_str(f['label'])),
            pills(teams, ctl('cb ${f['key']}').text, (x) => setState(() => ctl('cb ${f['key']}').text = x)),
          ] else
            input('cb ${f['key']}', _str(f['label']), type: f['type'] == 'long' ? 'long' : const ['number', 'score'].contains(f['type']) ? 'number' : 'text'),
        if ((p['fields'] as List).any((f) => (f as Map)['type'] == 'date')) muted('Write dates as 2027-01-31'),
      ], gap: 9)),
      button(busy ? 'Saving…' : 'Save', () {
        final body = <String, dynamic>{'id': form!['id'], 'kind': form!['kind'], 'parent': form!['parent']};
        for (final f in (p['fields'] as List).cast<Map>()) {
          body[_str(f['key'])] = ctl('cb ${f['key']}').text.trim();
        }
        for (final key in (p['need'] as List).cast<String>()) {
          if (_str(body[key]).isEmpty) {
            setState(() => note = 'Fill in ${(p['fields'] as List).cast<Map>().firstWhere((f) => f['key'] == key)['label']}');
            return;
          }
        }
        run(() async {
          await AppData.instance.api('club_save', method: 'POST', body: body, quiet: true);
          form = null;
          await load();
        });
      }),
    ];
  }

  // ---- one row, opened ----

  Widget points(String event) {
    final table = <String, List<int>>{for (final t in rowsOf('team', event)) _str(t['title']): [0, 0, 0]}; // played, points, difference
    for (final m in rowsOf('match', event)) {
      if (!scored(m)) continue;
      final a = _n(m['num']).round(), b = _n(m['num2']).round();
      for (final (name, mine, theirs) in [(_str(m['title']), a, b), (_str(m['extra']), b, a)]) {
        final row = table.putIfAbsent(name, () => [0, 0, 0]);
        row[0]++;
        row[1] += mine > theirs ? 2 : mine == theirs ? 1 : 0;
        row[2] += mine - theirs;
      }
    }
    final order = table.keys.toList()..sort((a, b) => table[b]![1] != table[a]![1] ? table[b]![1] - table[a]![1] : table[b]![2] - table[a]![2]);
    Widget cells(String name, String p, String diff, String pts, {bool head_ = false}) => Container(
          padding: const EdgeInsets.symmetric(vertical: 8),
          decoration: BoxDecoration(border: Border(bottom: BorderSide(color: head_ ? ink : line_))),
          child: Row(children: [
            Expanded(child: one(name, size: head_ ? 11.5 : 13, weight: head_ ? FontWeight.w500 : FontWeight.w700, tint: head_ ? mut : ink)),
            for (final v in [p, diff, pts]) SizedBox(width: 40, child: Text(v, textAlign: TextAlign.right, style: style(head_ ? 11.5 : 13, weight: FontWeight.w800, color: head_ ? mut : ink))),
          ]),
        );
    return box(col([
      cells('Team', 'P', '+/-', 'Pts', head_: true),
      for (final name in order) cells(name, '${table[name]![0]}', '${table[name]![2]}', '${table[name]![1]}'),
    ], gap: 0));
  }

  List<Widget> openView() {
    final r = open!;
    final p = partOf(_str(r['kind']));
    final mine = r['mine'] == true;
    final mark = _str(p['mark']);
    final link = _str(r['link']);
    final web = link.startsWith('http');
    return [
      Row(children: [
        IconButton(onPressed: () => setState(() => open = null), icon: Icon(Icons.arrow_back, color: ink)),
        Expanded(child: one(_str(p['one']), size: 14, weight: FontWeight.w800, tint: mut)),
        if (mine || admin) IconButton(onPressed: () => edit(_str(r['kind']), row: r), icon: Icon(Icons.edit_outlined, color: ink)),
        if (mine || admin)
          IconButton(
            onPressed: () {
              if (sure('cb ${r['id']}')) send('club_remove', {'id': r['id']});
            },
            icon: Icon(Icons.delete_outline, color: mut),
          ),
      ]),
      if (r['kind'] == 'video') cover(r, 190),
      text(heading(r), size: 22, weight: FontWeight.w800, title: true),
      if (sub(r).isNotEmpty) muted(sub(r)),
      if (r['kind'] == 'match' && scored(r)) Center(child: text('${r['num']} : ${r['num2']}', size: 44, weight: FontWeight.w900, color: tone)),
      if (web && r['kind'] == 'video') button('Watch', () => launchUrl(Uri.parse(link), mode: LaunchMode.externalApplication), height: 50, size: 15),
      if (!web && link.isNotEmpty && r['kind'] != 'match') box(Row(children: [Expanded(child: Text(link, style: style(14, weight: FontWeight.w800))), small('Copy', () => copy(link))])),
      if (_str(r['body']).isNotEmpty) box(text(_str(r['body']), size: 13.5)),
      if (r['kind'] == 'team' && _str(r['extra']).isNotEmpty) button('Call the captain', () => launchUrl(Uri.parse('tel:${r['extra']}')), ghost: true),
      if (mark.isNotEmpty) button(marked.contains(r['id']) ? '$mark ✓' : mark, () => send('club_mark', {'id': r['id']}), ghost: !marked.contains(r['id'])),
      if (admin && r['status'] == 'Waiting') button('Approve', () => send('club_approve', {'id': r['id'], 'table': 'entry', 'status': 'Live'})),
      for (final child in parts.where((c) => c['parent'] == r['kind'])) ...[
        head(_str(child['label'])),
        if (child['chat'] == true)
          ...chat(_str(child['id']), _str(r['id']))
        else ...[
          if (r['kind'] == 'event' && child['id'] == 'team') points(_str(r['id'])),
          if (busy && lists[child['id']] == null) const Center(child: CircularProgressIndicator()) else listOf(rowsOf(_str(child['id']), _str(r['id']))),
          if (child['by'] != 'admin' || admin) button('Add ${child['one']}', () => edit(_str(child['id']), parent: _str(r['id'])), ghost: true),
        ],
      ],
    ];
  }

  List<Widget> chat(String id, String? parent) => [
        for (final m in rowsOf(id, parent).take(100).toList().reversed)
          Align(
            alignment: m['mine'] == true ? Alignment.centerRight : Alignment.centerLeft,
            child: GestureDetector(
              onLongPress: () {
                if (m['mine'] == true || admin) send('club_remove', {'id': m['id']});
              },
              child: Container(
                constraints: const BoxConstraints(maxWidth: 260),
                padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 9),
                decoration: BoxDecoration(color: m['mine'] == true ? color : panel, border: Border.all(color: line_), borderRadius: BorderRadius.circular(math.min(radius, 16))),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                  if (m['mine'] != true) Text(_str(m['who']), style: style(10.5, weight: FontWeight.w800, color: tone)),
                  Text(_str(m['body']), style: style(13.5, color: m['mine'] == true ? Colors.white : ink)),
                ]),
              ),
            ),
          ),
        input('cb say', 'Write a message. Hold your own message to remove it.'),
        Row(children: [
          Expanded(
            child: button('Send', () {
              final body = ctl('cb say').text.trim();
              if (body.isEmpty) return;
              ctl('cb say').text = '';
              send('club_save', {'id': '', 'kind': id, 'parent': parent ?? '', 'body': body});
            }),
          ),
          const SizedBox(width: 10),
          SizedBox(width: 96, child: button('Refresh', () => run(load), ghost: true)),
        ]),
      ];

  List<Widget> guideView() => [
        for (final (i, g) in (club['guides'] as List).cast<Map>().indexed)
          box(col([
            Row(children: [Expanded(child: text(_str(g['title']), size: 14.5, weight: FontWeight.w800, title: true)), Icon(guideOpen == i ? Icons.expand_less : Icons.expand_more, color: tone)]),
            if (guideOpen == i) text(_str(g['body']), size: 13),
          ], gap: 8), onTap: () => setState(() => guideOpen = guideOpen == i ? -1 : i)),
      ];

  List<Widget> membersView() => [
        for (final m in members)
          box(Row(children: [
            Expanded(child: col([one(_str(m['name']), weight: FontWeight.w800), one(m['role'] == 'admin' ? 'Admin' : _str(m['status']), size: 11.5, tint: mut)], gap: 1)),
            if (m['role'] != 'admin' && m['status'] != 'Live') small('Approve', () => send('club_approve', {'id': m['id'], 'table': 'member', 'status': 'Live'})),
            if (m['role'] != 'admin' && m['status'] != 'Blocked') ...[const SizedBox(width: 6), small('Block', () => send('club_approve', {'id': m['id'], 'table': 'member', 'status': 'Blocked'}), ghost: true)],
          ]), row: true),
        if (members.isEmpty) empty('No members yet'),
      ];

  /// What someone sees before they can take part: why, and the way in.
  Widget gate() {
    if (!AppData.instance.hasBackend) return box(text('Connect the database in Oryqen to share this with others. The guides work without it.', size: 13));
    if (!AppData.instance.loggedIn) {
      return box(col([
        text('Join $place', size: 17, weight: FontWeight.w800, title: true),
        muted('Make a free account to see what others post and to add your own.'),
        button('Create account', () => widget.env.onNavigate('signup')),
        button('I already have one', () => widget.env.onNavigate('login'), ghost: true),
      ], gap: 9));
    }
    if (me != null && !inside) {
      return box(col([
        text(me!['status'] == 'Blocked' ? 'Your account is blocked' : 'Waiting for the admin', size: 17, weight: FontWeight.w800, title: true),
        muted('You can read the guides until then.'),
        button('Check again', () {
          asked = false;
          changed();
        }, ghost: true),
      ], gap: 9));
    }
    return const Padding(padding: EdgeInsets.all(20), child: Center(child: CircularProgressIndicator()));
  }

  @override
  Widget build(BuildContext context) {
    if (form != null) return col([...formView(), if (note.isNotEmpty) muted(note)]);
    if (open != null) return col([...openView(), if (note.isNotEmpty) muted(note)]);
    final tabs = [for (final p in parts) if (p['parent'] == null) (_str(p['id']), _str(p['label'])), ('guide', 'Guides'), if (admin) ('members', 'Members')];
    final current = tabs.firstWhere((t) => t.$1 == tab, orElse: () => tabs.first);
    final part = tab == 'guide' || tab == 'members' ? null : partOf(tab);
    return col([
      header(),
      pills([for (final t in tabs) t.$2], current.$2, (x) => go(tabs.firstWhere((t) => t.$2 == x).$1)),
      if (tab == 'guide')
        ...guideView()
      else if (me == null || !inside)
        gate()
      else if (tab == 'members')
        ...membersView()
      else if (part!['chat'] == true)
        ...chat(tab, null)
      else ...[
        if (busy && lists[tab] == null) const Center(child: CircularProgressIndicator()) else listOf(rowsOf(tab)),
        if (part['by'] != 'admin' || admin) button('Add ${part['one']}', () => edit(tab)),
      ],
      if (note.isNotEmpty) muted(note),
      if (AppData.instance.hasBackend && AppData.instance.loggedIn) button('Log out', () => AppData.instance.run({'type': 'logout'}), ghost: true, height: 34, size: 11.5),
    ]);
  }
}
