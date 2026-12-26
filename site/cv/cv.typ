// The CV of ammarmian.fr. The words are not here: site/src/cv.py hands them over from site/src/content.py.
// The type is that of the habilitation: Baskerville for the text, Fell for the titles, spaced small capitals for
// dates and labels, thin rules, black on white with two greys and one deep red.
#let d = json(sys.inputs.at("words", default: "words.json"))
#let ink = luma(0)
#let grey = luma(42%)
#let light = luma(62%)
#let red = rgb("#b3261e")
#let left-margin = 21mm
#let top-margin = 19mm
#let rule = line(length: 100%, stroke: 0.4pt + ink)

#set document(title: "Ammar Mian, CV", author: "Ammar Mian")
#set page(paper: "a4", margin: (left: left-margin, right: 21mm, top: top-margin, bottom: 19mm), footer: context {
  let n = counter(page).get().first()
  let last = counter(page).final().first()
  set text(9.5pt, fill: grey)
  // the fox walks one step further along the foot of each page
  place(top + left, dx: 50mm + 85mm * (n - 1) / calc.max(1, last - 1), dy: -2.4mm, image("art/fox-walk.png", height: 5.2mm, scaling: "pixelated", alt: ""))
  grid(columns: (1fr, auto), emph[Ammar Mian, #d.date], [#n])
})
#set text(font: "Baskervaldx", size: 10.5pt, fill: ink, lang: "en", number-type: "old-style", hyphenate: false)
#set par(leading: 0.58em, spacing: 0.7em)
#show regex("[ \u{a0}]J"): it => [#it.text.first()#h(0.12em)J] // the font draws a J too close to the word before it
#let to(u, t) = link(u, underline(stroke: 0.4pt + red, offset: 1.8pt, t))

#let run(r) = {
  let t = r.t
  if r.b { t = strong(t) }
  if r.i { t = emph(t) }
  if r.l != "" { t = text(lang: r.l, t) }
  if r.u != "" { t = to(r.u, t) }
  t
}
#let runs(R) = R.map(run).join()
#let quiet(t) = text(fill: grey, t)
#let label(t, fill: grey) = text(fill: fill, tracking: 0.05em, smallcaps(lower(t)))
#let title(t, url: "") = strong(if url != "" { to(url, t) } else { t })

#show heading.where(level: 1): it => block(above: 9mm, below: 4mm, sticky: true, {
  text(font: "IM Fell English", weight: "regular", size: 20pt, it.body)
  v(2.6mm, weak: true)
  rule
})
#show heading.where(level: 2): it => block(above: 6mm, below: 3.2mm, sticky: true, text(weight: "regular", size: 10.5pt, label(it.body.text, fill: red)))

// ---- the tower, and the places in it (points of the picture) that the positions lead to, from the top room down
#let tower = (x: 108mm, y: 77mm, w: 91mm, pw: 845)
#let rooms = ((393, 272), (402, 300), (445, 367), (402, 472), (350, 637))
#let at(p) = (tower.x + p.at(0) / tower.pw * tower.w, tower.y + p.at(1) / tower.pw * tower.w)
#place(top + left, dx: tower.x - left-margin, dy: tower.y - top-margin, image("art/tower.png", width: tower.w, scaling: "pixelated", alt: "A ruined mage tower on a floating island, with a fox in the top room"))

// a leader line, as in a plate of a science book: along the line of text, then to the thing, ending in a small circle
#let leader(width, to) = context {
  let h = here().position()
  let (x, y) = (h.x + width + 2.2mm, h.y - 1.1mm)
  let (tx, ty) = at(to)
  let run = calc.max(4mm, (tx - x) - calc.min((tx - x) * 0.55, calc.abs(ty - y) * 0.8))
  let len = calc.sqrt(calc.pow((tx - x - run).pt(), 2) + calc.pow((ty - y).pt(), 2))
  let r = 0.85mm
  let (ex, ey) = (tx - (tx - x - run) / len * r.pt(), ty - (ty - y) / len * r.pt())
  let path(s) = place(top + left, dx: x - h.x, dy: y - h.y, curve(stroke: s, curve.move((0mm, 0mm)), curve.line((run, 0mm)), curve.line((ex - x, ey - y))))
  path((paint: white, thickness: 2pt, cap: "round", join: "round"))
  path((paint: ink, thickness: 0.4pt, join: "round"))
  place(top + left, dx: tx - h.x - r, dy: ty - h.y - r, circle(radius: r, fill: white, stroke: 0.6pt + red))
}

// how to reach me stands at the top right; the lines of an address stay lines
#place(top + left, dx: tower.x - left-margin, dy: 2.5mm, block(width: 80mm, for c in d.contact {
  block(below: 3.2mm, if c.all(r => r.u == "") { c.map(run).join(linebreak()) } else { runs(c) })
}))
#let first(t) = [#text(fill: red, t.first())#t.slice(1)]
#block(below: 8mm, {
  set par(leading: 0.2em)
  set text(font: "Pirata One", size: 54pt)
  [#first("Ammar") \ #first("Mian")]
})
#block(width: 78mm, below: 3.2mm, text(12pt, runs(d.about)))
#if d.now.len() > 0 { block(width: 78mm, quiet(emph(runs(d.now)))) }
#v(3mm)
#for (i, p) in d.positions.enumerate() {
  block(width: 81mm, below: 4mm, breakable: false, {
    label(p.when)
    linebreak()
    let t = title(p.title)
    if i < rooms.len() { box(context leader(measure(t).width, rooms.at(i))) }
    t
    linebreak()
    p.text
  })
}

#let row(a, b, below: 2.9mm) = block(below: below, breakable: false, grid(columns: (50mm, 1fr), column-gutter: 3mm, a, b))

= Service
#for s in d.service { row(title(s.title, url: s.url), runs(s.text)) }

= Projects
#for s in d.projects { row(title(s.title, url: s.url), runs(s.text)) }

= Students
#for g in d.students {
  [== #g.name]
  for s in g.items {
    row([#strong(s.name) \ #label(s.when)], [#text(lang: s.lang, emph(s.title)) #if s.w != "" [\ #quiet(s.w)]])
  }
}

= Publications
#set text(10pt)
#show regex("pp?\. \d"): it => it.text.replace(" ", "\u{a0}")
#for g in d.papers {
  [== #(g.name + " (" + str(g.items.len()) + ")")]
  for p in g.items {
    block(below: 2.5mm, breakable: false, grid(columns: (12mm, 1fr), column-gutter: 3mm, label(p.year), {
      runs(p.authors)
      [. “#text(lang: p.lang, p.title)”. ]
      if p.venue.len() > 0 { runs(p.venue); [. ] } else if p.kind == "Thesis" [PhD thesis. ]
      let (kind, n, u) = if p.doi != "" { ("doi", p.doi, "https://doi.org/" + p.doi) } else { ("", p.url.split("/").last(), p.url) }
      link(u, text(8.6pt, quiet(if kind != "" [#label(kind)~#n] else { n })))
    }))
  }
}
