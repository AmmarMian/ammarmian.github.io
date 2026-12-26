// The CV of ammarmian.fr. The words are not here: site/src/cv.py hands them over from site/src/content.py.
#let d = json(sys.inputs.at("words", default: "words.json"))
#let ink = rgb("#1a1a30")
#let soft = rgb("#5a6384")
#let gold = rgb("#d68a22")
#let left-margin = 20mm

#set document(title: "Ammar Mian, CV", author: "Ammar Mian")
#set page(paper: "a4", margin: (left: left-margin, right: 20mm, top: 18mm, bottom: 18mm), footer: context {
  set text(8.5pt, fill: soft)
  let n = counter(page).get().first()
  // the fox walks one step further along the foot of each page
  let far = 118mm * (n - 1) / calc.max(1, counter(page).final().first() - 1)
  place(top + left, dx: 56mm + far * 0.65, dy: -2.6mm, image("art/fox-walk.png", height: 5.2mm, scaling: "pixelated", alt: ""))
  grid(columns: (1fr, auto), [Ammar Mian, #d.date], [#n / #counter(page).final().first()])
})
#set text(font: "Newsreader Text", size: 9.6pt, fill: ink, lang: "en", number-type: "old-style")
#set par(leading: 0.56em, spacing: 0.7em)
#show regex("\d (January|February|March|April|May|June|July|August|September|October|November|December)"): it => box(it) // a day stays with its month
#show link: it => underline(stroke: 0.5pt + gold, offset: 2pt, it)

#let run(r) = {
  let t = r.t
  if r.b { t = text(weight: 600, t) }
  if r.i { t = emph(t) }
  if r.l != "" { t = text(lang: r.l, t) }
  if r.u != "" { t = link(r.u, t) }
  t
}
#let runs(R) = R.map(run).join()
#let quiet(t) = text(fill: soft, t)
#let title(t, url: "") = text(weight: 600, 10pt, if url != "" { link(url, t) } else { t })

#show heading.where(level: 1): it => block(above: 9mm, below: 4mm, sticky: true, text(font: "Newsreader Display", weight: 300, size: 23pt, tracking: -0.01em, it.body))
#show heading.where(level: 2): it => block(above: 5mm, below: 2.6mm, sticky: true, text(font: "Newsreader Text", weight: 600, size: 10.8pt, it.body))

// ---- the tower, and the places in it (points of the picture) that the positions lead to, from the top room down
#let tower = (x: 107mm, y: 76mm, w: 93mm, pw: 845)
#let rooms = ((393, 272), (402, 300), (445, 367), (402, 472), (350, 637))
#let at(p) = (tower.x + p.at(0) / tower.pw * tower.w, tower.y + p.at(1) / tower.pw * tower.w)
#place(top + left, dx: tower.x - left-margin, dy: tower.y - 18mm, image("art/tower.png", width: tower.w, scaling: "pixelated", alt: "A ruined mage tower on a floating island, with a fox in the top room"))

// a leader line, as in a plate of a science book: along the line of text, then to the thing, ending in a small circle
#let leader(width, to) = context {
  let h = here().position()
  let (x, y) = (h.x + width + 2.2mm, h.y - 1.1mm)
  let (tx, ty) = at(to)
  let run = calc.max(4mm, (tx - x) - calc.min((tx - x) * 0.55, calc.abs(ty - y) * 0.8))
  let len = calc.sqrt(calc.pow((tx - x - run).pt(), 2) + calc.pow((ty - y).pt(), 2))
  let r = 0.9mm
  let (ex, ey) = (tx - (tx - x - run) / len * r.pt(), ty - (ty - y) / len * r.pt())
  let path(s) = place(top + left, dx: x - h.x, dy: y - h.y, curve(stroke: s, curve.move((0mm, 0mm)), curve.line((run, 0mm)), curve.line((ex - x, ey - y))))
  path((paint: white, thickness: 2.2pt, cap: "round", join: "round"))
  path((paint: ink, thickness: 0.6pt, join: "round"))
  place(top + left, dx: tx - h.x - r, dy: ty - h.y - r, circle(radius: r, fill: white, stroke: 0.7pt + ink))
}

// how to reach me stands at the top right; the lines of an address stay lines
#place(top + left, dx: 107mm - left-margin, dy: 2mm, block(width: 80mm, for c in d.contact {
  block(below: 3mm, if c.all(r => r.u == "") { c.map(run).join(linebreak()) } else { runs(c) })
}))
#text(font: "Pirata One", size: 54pt)[#set par(leading: 0.2em); Ammar \ Mian]
#v(-6mm)
#block(width: 78mm, below: 3mm, text(11pt, runs(d.about)))
#if d.now.len() > 0 { block(width: 74mm, above: 3mm, quiet(runs(d.now))) }
#v(5mm)
#for (i, p) in d.positions.enumerate() {
  block(width: 74mm, below: 4.2mm, breakable: false, {
    quiet(p.when)
    linebreak()
    let t = title(p.title)
    if i < rooms.len() { box(context leader(measure(t).width, rooms.at(i))) }
    t
    linebreak()
    p.text
  })
}

#let row(a, b) = grid(columns: (50mm, 1fr), column-gutter: 5mm, a, b)
= Service
#for s in d.service { block(below: 3.4mm, breakable: false, row(title(s.title, url: s.url), runs(s.text))) }

= Projects
#for s in d.projects { block(below: 3.4mm, breakable: false, row(title(s.title, url: s.url), runs(s.text))) }

= Students
#for g in d.students {
  [== #g.name]
  for s in g.items {
    block(below: 3mm, breakable: false, row([#text(weight: 600, s.name) \ #quiet(s.when)], [#text(lang: s.lang, emph(s.title)) #if s.w != "" [\ #quiet(s.w)]]))
  }
}

= Publications
#for g in d.papers {
  [== #g.name]
  for p in g.items {
    block(below: 3.4mm, breakable: false, grid(columns: (11mm, 1fr), column-gutter: 3mm, quiet(p.year), {
      text(weight: 600, lang: p.lang, p.title)
      linebreak()
      runs(p.authors)
      linebreak()
      if p.venue.len() > 0 { quiet(runs(p.venue)); quiet[, ] } else if p.kind == "Thesis" { quiet[PhD thesis, ] }
      if p.doi != "" { link("https://doi.org/" + p.doi, "doi") } else { link(p.url, "HAL") }
    }))
  }
}
