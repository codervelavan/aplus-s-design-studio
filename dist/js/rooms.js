// Halfway through each scroll hold is the completed, registered interior.
export const finishedPose = room => room.arrival + (room.id === 'overview' ? 0 : .00048);

export const rooms = [
  {
    "id": "living",
    "label": "Living",
    "start": 0.42,
    "arrival": 0.512,
    "position": [
      -1.05,
      1.64,
      2.65
    ],
    "target": [
      -5.15,
      1.12,
      2.63
    ],
    "anchor": "sofa",
    "path": [
      [
        0.445,
        [
          0.05,
          1.68,
          6.05
        ],
        [
          -1.7,
          1.45,
          3.3
        ]
      ]
    ]
  },
  {
    "id": "kitchen",
    "label": "Kitchen",
    "start": 0.553,
    "arrival": 0.58,
    "position": [
      -2.65,
      1.62,
      -1.35
    ],
    "target": [
      -5.82,
      1.17,
      -3.19
    ],
    "anchor": "island",
    "path": [
      [
        0.554,
        [
          -1.4,
          1.64,
          0.26
        ],
        [
          -4.7,
          1.2,
          -2.8
        ]
      ]
    ]
  },
  {
    "id": "dining",
    "label": "Dining",
    "start": 0.607,
    "arrival": 0.635,
    "position": [
      0.32,
      1.65,
      -1.15
    ],
    "target": [
      1.12,
      1.1,
      -4.58
    ],
    "anchor": "dining",
    "path": [
      [
        0.612,
        [
          -1.08,
          1.63,
          -1.4
        ],
        [
          0.72,
          1.42,
          -4.5
        ]
      ]
    ]
  },
  {
    "id": "bedroom",
    "label": "Bedroom",
    "start": 0.669,
    "arrival": 0.694,
    "position": [
      2.8,
      1.63,
      -1.18
    ],
    "target": [
      5.86,
      1.17,
      -3.56
    ],
    "anchor": "suite",
    "path": [
      [
        0.672,
        [
          1.88,
          1.62,
          -1.08
        ],
        [
          5.8,
          1.23,
          -3.4
        ]
      ]
    ]
  },
  {
    "id": "bath",
    "label": "Bath",
    "start": 0.722,
    "arrival": 0.744,
    "position": [
      3.25,
      1.65,
      2.07
    ],
    "target": [
      6.65,
      1.25,
      3.7
    ],
    "anchor": "bath",
    "path": [
      [
        0.722,
        [
          1.77,
          1.63,
          -0.12
        ],
        [
          1.85,
          1.52,
          2.8
        ]
      ],
      [
        0.732,
        [
          1.78,
          1.64,
          1.86
        ],
        [
          5.3,
          1.34,
          3.65
        ]
      ]
    ]
  }
];
