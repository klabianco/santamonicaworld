// Reviewed public starting views for docs/zoo/path-views. Each entry gives
// trail x, z, look-at x, z in metres and pitch in radians. Ground level
// always comes from the public path resolver, including lifts and closures.
const ZooViewpoints=Object.freeze({
  midbridge: [-141.99363,240.98846,-100,264,-0.125],
  upper: [-96.77,259.06,-87.4,254.45,-0.1],
  lower: [-95.81,258.65,-87.88,254.09,0.045],
  ttbistro: [-100.42883,302.49838,-96.37,301.43,0.012],
  monkey: [75.14,294.75,65.96,296.75,-0.17],
  canopy: [7.980706,319.410824,1.4,316.7,0.32],
  underneath: [38.96,281.04,29.66,281.42,-0.025],
  tiger: [84.2,296.66,79.9,285.94,0.025],
  eagledeck: [-268.43276,421.52279,-256,407,-0.15],
  eastsky: [192.1,371.14,204.07,376.99,0.06],
  westapproach: [-306.41,258.79,-317.98,262.7,0.03],
  bridgebench: [165.85,463.96,168.45,470.61,-0.074],
  campunder: [244.35,459.77,244.15,466.03,-0.14],
  splashfront: [269,457.03,271.71,446.91,0.006],
  splashinside: [268.8,446.06,272.6,446.85,-0.054],
  huamei: [-78.9,185.6,-88.715,188.16,0.035],
  rocksapproach: [-95.65,49.21,-104.82,64.33,-0.06],
  meerkat: [31.1,-199.1,31.52,-192.99,-0.145],
  owens: [-34.48,240.71,-22.2,239.28,-0.11],
  beararch: [-340.74,352.98,-344.71,347.12,0.078],
  bearwindow: [-343.21,348.84,-337.13,345.33,0.096],
  polarcourt: [-355.1,329.12,-347.53,330.25,-0.05],
  exitview: [179.14,302.41,174.2,291.7,-0.018],
  centennial: [103.95,389.95,118,405,-0.13],
  reptileentry: [80.249001,407.988755,74.22,412.47,0.095],
  turtlewalk: [37.947938,427.595189,27.3,431.89,-0.09],
  sabertooth: [-109.2142,-54.73,-115,-43.4,-0.14],
  hippolook: [-79.983726,413.549759,-96.8,406.9,-.15],
  hippobend: [-76.597973,416.503847,-69.9,418.3,-.17],
  hippoglass: [-105.695586,409.899169,-106.75,402,-.13],
  lagroom: [129.35,206.62,139.99,205.21,-.09],
  lagturn: [145.81,199.03,145.55,192.65,-.056],
  lagstone: [145.55,192.65,139.39,191.9,-.18],
  lagbridge: [144.906,185.986,144.5,179.21,-.12],
  lagfalls: [144.79,184.05,151.2,181.55,-.126]
})

// View-to-path index used by the evidence map. The closure view at
// Owens stays in the gallery and the CSV, outside the survey subset.
const ZooViewSegments=Object.freeze({
  midbridge:32,upper:8,lower:82,ttbistro:28,monkey:18,canopy:176,underneath:34,tiger:13,
  eagledeck:12,eastsky:35,westapproach:60,bridgebench:123,campunder:121,
  splashfront:142,splashinside:129,huamei:50,rocksapproach:198,meerkat:52,
  owens:null,beararch:189,bearwindow:189,polarcourt:190,exitview:149,
  centennial:22,reptileentry:135,turtlewalk:136,sabertooth:72,
  hippolook:182,hippobend:182,hippoglass:182,lagroom:153,
  lagturn:41,lagstone:41,lagbridge:40,lagfalls:40
})
