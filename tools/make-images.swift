// The site's made images, made once and committed: the social previews as
// cyanotypes and the favicons as the About page's happy face.
//
//   swift tools/make-images.swift
//
// Run from the repository's root. The Ink and the Paper are read from
// assets/css/jekyll-theme-chirpy.scss and the face from _includes/smiley.html,
// so a change there is a change here on the next run. The previews' sources
// live in tools/og-src/ (out of the site) and the portrait at
// assets/img/prof_pic.jpg.
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
func read(_ path: String) -> String { try! String(contentsOf: root.appendingPathComponent(path), encoding: .utf8) }
func matches(_ pattern: String, _ text: String) -> [[Int]] {
  let r = try! NSRegularExpression(pattern: pattern, options: .anchorsMatchLines)
  return r.matches(in: text, range: NSRange(text.startIndex..., in: text)).map { m in
    (1..<m.numberOfRanges).map { Int(text[Range(m.range(at: $0), in: text)!], radix: pattern.contains("#") ? 16 : 10)! }
  }
}

let scss = read("assets/css/jekyll-theme-chirpy.scss")
func token(_ name: String) -> [Double] {
  let v = matches("^\\$\(name): #([0-9a-fA-F]{6})", scss)[0][0]
  return [Double((v >> 16) & 255), Double((v >> 8) & 255), Double(v & 255)]
}
let ink = token("ink-light"), paper = token("paper")

func context(_ w: Int, _ h: Int) -> CGContext {
  CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
            space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
}
func encode(_ ctx: CGContext, _ type: UTType) -> Data {
  let data = NSMutableData()
  let dst = CGImageDestinationCreateWithData(data, type.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(dst, ctx.makeImage()!, [kCGImageDestinationLossyCompressionQuality: 0.85] as CFDictionary)
  CGImageDestinationFinalize(dst)
  return data as Data
}
func write(_ data: Data, _ path: String) {
  try! data.write(to: root.appendingPathComponent(path))
  print("wrote", path)
}
func rgb(_ c: [Double]) -> CGColor { CGColor(red: c[0] / 255, green: c[1] / 255, blue: c[2] / 255, alpha: 1) }

// A cyanotype at 1200 × 630, as on screen (DESIGN.md): the picture's greys,
// at contrast 1.15, printed from the Ink in the shadows to the Paper in the
// lights. A cover fills the sheet; otherwise the picture sits whole on Paper.
func cyanotype(_ from: String, _ to: String, cover: Bool) {
  let src = CGImageSourceCreateWithURL(root.appendingPathComponent(from) as CFURL, nil)!
  let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
  let W = 1200, H = 630
  let ctx = context(W, H)
  ctx.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1))
  ctx.fill(CGRect(x: 0, y: 0, width: W, height: H))
  let sx = Double(W) / Double(img.width), sy = Double(H) / Double(img.height)
  let s = cover ? max(sx, sy) : min(sx, sy)
  let w = Double(img.width) * s, h = Double(img.height) * s
  ctx.interpolationQuality = .high
  ctx.draw(img, in: CGRect(x: (Double(W) - w) / 2, y: (Double(H) - h) / 2, width: w, height: h))
  let p = ctx.data!.bindMemory(to: UInt8.self, capacity: W * H * 4)
  for i in stride(from: 0, to: W * H * 4, by: 4) {
    let g = (0.2126 * Double(p[i]) + 0.7152 * Double(p[i + 1]) + 0.0722 * Double(p[i + 2])) / 255
    let t = min(1, max(0, (g - 0.5) * 1.15 + 0.5))
    for c in 0..<3 { p[i + c] = UInt8((ink[c] + t * (paper[c] - ink[c])).rounded()) }
  }
  write(encode(ctx, .jpeg), to)
}

cyanotype("tools/og-src/projects.jpg", "assets/img/og/projects.jpg", cover: true)
cyanotype("tools/og-src/natural-steganography.jpg", "assets/img/og/natural-steganography.jpg", cover: true)
cyanotype("assets/img/prof_pic.jpg", "assets/img/og/portrait.jpg", cover: false)

// The happy face's squares, as (column, row) on its 13 × 13 grid of 12-unit
// squares: its eyes are rects, its smile a path of runs (M x y h width).
let smiley = read("_includes/smiley.html")
let happy = String(smiley[smiley.range(of: "happy\" -%}")!.upperBound...].prefix { $0 != "{" })
let eyes = matches("<rect x=\"(\\d+)\" y=\"(\\d+)\" width=\"(\\d+)\"", smiley)
let smile = matches("M(\\d+) (\\d+)h(\\d+)", happy)
let squares = (eyes + smile).flatMap { r in (0..<r[2] / 12).map { (r[0] / 12 + $0, r[1] / 12) } }
let cols = squares.map { $0.0 }, rows = squares.map { $0.1 }
let across = cols.max()! - cols.min()! + 1, down = rows.max()! - rows.min()! + 1

// Each square a whole number of pixels, the face centred on a Paper square,
// a square's width of Paper at least on every side. A maskable icon keeps the
// face inside the middle 80% circle, so it gets a smaller square.
func face(_ size: Int, room: Int = across + 2) -> CGContext {
  let u = size / room, ox = (size - across * u) / 2, oy = (size - down * u) / 2
  let ctx = context(size, size)
  ctx.setFillColor(rgb(paper))
  ctx.fill(CGRect(x: 0, y: 0, width: size, height: size))
  ctx.setFillColor(rgb(ink))
  for (c, r) in squares {
    ctx.fill(CGRect(x: ox + (c - cols.min()!) * u, y: size - oy - (r - rows.min()! + 1) * u, width: u, height: u))
  }
  return ctx
}

let dir = "assets/img/favicons/"
try! FileManager.default.createDirectory(at: root.appendingPathComponent(dir), withIntermediateDirectories: true)
write(encode(face(96), .png), dir + "favicon-96x96.png")
write(encode(face(180), .png), dir + "apple-touch-icon.png")
write(encode(face(192), .png), dir + "web-app-manifest-192x192.png")
write(encode(face(512, room: across + 4), .png), dir + "web-app-manifest-512x512.png")

// The .ico holds 16, 32 and 48 as PNGs; the SVG is the 16-pixel drawing.
let le = { (n: Int, bytes: Int) in (0..<bytes).map { UInt8((n >> (8 * $0)) & 255) } }
let pngs = [16, 32, 48].map { ($0, encode(face($0), .png)) }
var ico = Data([0, 0, 1, 0] + le(pngs.count, 2))
var at = 6 + 16 * pngs.count
for (s, png) in pngs {
  ico.append(contentsOf: [UInt8(s), UInt8(s), 0, 0] + le(1, 2) + le(32, 2) + le(png.count, 4) + le(at, 4))
  at += png.count
}
for (_, png) in pngs { ico.append(png) }
write(ico, dir + "favicon.ico")

let u = 16 / (across + 2), ox = (16 - across * u) / 2, oy = (16 - down * u) / 2
let hex = { (c: [Double]) in "#" + c.map { String(format: "%02x", Int($0)) }.joined() }
let rects = squares.map { (c, r) in
  "<rect x=\"\(ox + (c - cols.min()!) * u)\" y=\"\(oy + (r - rows.min()!) * u)\" width=\"\(u)\" height=\"\(u)\"/>"
}.joined()
write(Data(("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" shape-rendering=\"crispEdges\">"
  + "<rect width=\"16\" height=\"16\" fill=\"\(hex(paper))\"/><g fill=\"\(hex(ink))\">\(rects)</g></svg>\n").utf8), dir + "favicon.svg")
