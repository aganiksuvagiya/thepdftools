import Vision
import AppKit
for path in CommandLine.arguments.dropFirst() {
  guard let image = NSImage(contentsOfFile: path), let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
  let request = VNRecognizeTextRequest(); request.recognitionLevel = .accurate; request.usesLanguageCorrection = false; request.recognitionLanguages = ["en-US"]
  try! VNImageRequestHandler(cgImage: cg).perform([request])
  print("=== " + path)
  for o in request.results ?? [] { print(o.topCandidates(1).first?.string ?? "") }
}
