// The same one-based Atlas lesson numbers are used in joints.html deep links.
export const chapters = [
  [337, 'Heat diffusion', 'The hot center cools as heat spreads. The bracket spans two standard deviations of the temperature profile.'],
  [277, 'Thermal expansion', 'The dashed line marks the original end. A free 240 mm bar grows by 0.864 mm for a 300 °C rise. Only the growth is enlarged 60×.'],
  [333, 'Curvature', 'Turn the ends of a strip. The distance b from the middle to the height of the ends grows with curvature.'],
  [340, 'Yielding', 'The outer layers stretch or shorten most. Red marks the layers that reach the ideal yield limit.'],
  [343, 'Springback', 'Open the grips. The elastic part of the bend disappears. The strip retains about 2 mm of its original 6.39 mm rise.'],
  [309, 'Weld heating', 'An ideal fixture keeps two joined plates flat. The temperature tracks the hottest cell of a single section as a heat source passes.'],
  [322, 'Plastic strain', 'Look across 24 mm of the seam. The four layers separate for visibility. Red marks the magnitude of plastic strain that remains as the steel cools.'],
  [346, 'Residual bow', 'Release the grips after 1,200 seconds. A strain difference through the thickness lifts the ends by about 0.142 mm in this model.']
]

// Zero-based lesson IDs, matching clip_math in src/examples.blood.
export const sources = [
  [336,270,269], [276,316], [332,330,288,278], [339,341,324,325],
  [342,340,289], [308,267,309,310,327,333], [321,320,319,323], [345,343,344,346]
]
export const clipFor = id => sources.findIndex(ids=>ids.includes(id))
