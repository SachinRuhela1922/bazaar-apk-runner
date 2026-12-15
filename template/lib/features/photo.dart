// Take or choose a photo (feature: photo). Stub: template/stubs/photo.dart.
import 'dart:typed_data';

import 'package:image_picker/image_picker.dart';

const bool photoAvailable = true;

/// source: camera | gallery. Returns the picture's bytes, or null when cancelled.
Future<Uint8List?> pickPhoto(String source) async {
  final file = await ImagePicker().pickImage(
    source: source == 'camera' ? ImageSource.camera : ImageSource.gallery,
    maxWidth: 2000,
    imageQuality: 85,
  );
  return file?.readAsBytes();
}
