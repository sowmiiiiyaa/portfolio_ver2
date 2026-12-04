export const heroMotion = {
  reveal: {
    badge: 0,
    name: 0.1,
    statement: 0.95,
    paragraph: 1.35,
    actions: 1.7,
    trust: 2.05,
    cluster: 2.5,
  },
  duration: {
    reveal: 0.42,
    nameType: 0.7,
    wordStagger: 0.08,
    cluster: 0.75,
  },
  scrollHint: {
    hideAt: 80,
    fadeDuration: 0.22,
  },
  terminal: {
    typeInterval: 40,
    linePause: 400,
    holdDuration: 3000,
    eraseInterval: 20,
  },
  parallax: {
    lerp: 0.08,
    tileDistance: 18,
    tiltDegrees: 4,
    scrollDistance: 120,
  },
  animation: {
    caret: 0.9,
    badgePulse: 1.8,
    wheel: 1.4,
    terminalFloat: 6.8,
    orbitOne: 16,
    orbitTwo: 20,
    tileReveal: 0.42,
    tileRevealStagger: 0.09,
    tile: {
      linux: { duration: 6.4, delay: -1.2, order: 0 },
      docker: { duration: 7.2, delay: -3.4, order: 1 },
      jenkins: { duration: 5.8, delay: -4.8, order: 2 },
      aws: { duration: 6.7, delay: -2.2, order: 3 },
    },
    sparkle: {
      duration: 2.8,
      delays: [0, -0.7, -1.4, -2.1, -0.35, -1.8, -2.5, -1.1],
    },
  },
} as const;
