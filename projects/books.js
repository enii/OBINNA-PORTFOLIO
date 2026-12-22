/* The hand-built books: one entry per flip book, in carousel order: the architecture books first (the site
 * opens on them), then the products. A book is architecture when its discipline starts with "Architecture";
 * the top bar's Products and Architecture links jump to each group.
 * Projects added with the Studio (projects/projects.js) follow these.
 *
 *   slug         short name used in the link (…/#sting-rays)
 *   title        shown in the carousel caption
 *   discipline   "Practice · Field"; the part before the · also signs the back cover
 *   coverStyle   "dark" (renders on black), "light" (drawings on white) or "image" (photo fills the cover)
 *   cover        the cover image
 *   coverClass   extra classes for the cover image (cover__img--centred, --photo; see style.css)
 *   pageClass    extra classes for both covers (page--tangerine)
 *   coverTitle   the title as set on the cover; a line break (\n) starts a new line
 *   frames       Figma frames in reading order, each split across a two-page spread.
 *                Leave it empty ([]) and the book opens to one blank spread, with "Coming soon" on it,
 *                until its pages are ready.
 *                Each one's alt text describes the frame and the words in it, for screen readers.
 *   comingSoon   true while a book's pages are in but the project is still in progress: its drawings
 *                fade back like a watermark, with "Coming soon" over them. Delete the line when it's done.
 */
window.BOOKS = 
[
  {
    "slug": "vivonne-cabin",
    "title": "Vivonne Cabin",
    "discipline": "Architecture · Residential",
    "coverStyle": "image",
    "cover": "assets/images/vivonne-cabin-hero.webp",
    "coverTitle": "Vivonne\ncabin",
    "frames": [
      {
        "src": "assets/images/vivonne-01-site.webp",
        "alt": "Vivonne Cabin, site plan (sheet A01): lot 143 on Crabb Road with the proposed cabin, the north point and boundary dimensions, and a 3D terrain model and contour map of the site with its levels: highest point RL 8.36, lowest RL 6.75, a 1.6 m fall across the lot and a 3–4% slope. Beside it, the site information and the proposal: two ways of building the same 10.66 × 6.66 m cabin, the first a simple gable with no eaves that suits a high bushfire rating, the second a split skillion with modest overhangs."
      },
      {
        "src": "assets/images/vivonne-02-option1.webp",
        "alt": "Vivonne Cabin, option 01: a 3D view of the gable-roofed cabin among trees on its steel piers, with its deck, stair and full-height glazing, beside the project details, the context and the list of sheets."
      },
      {
        "src": "assets/images/vivonne-03-plans.webp",
        "alt": "Vivonne Cabin, option 01, floor plan and elevations (sheet A02, 1:50): the floor plan with dimensions and room areas, and the north, south, east and west elevations. Overview: this stage developed the floor plan and elevations, planning internal spaces, positioning doors and windows, establishing dimensions and specifying materials and finishes."
      },
      {
        "src": "assets/images/vivonne-04-section.webp",
        "alt": "Vivonne Cabin, option 01, section and detail (sheet A03): section 01 through the living area and bathroom at 1:25, from the Colorbond roof down to the Uni-Pier footing, with a footing detail at 1:10. Overview: this stage developed detailed building sections and construction details to understand how the structural elements come together."
      },
      {
        "src": "assets/images/vivonne-05-details.webp",
        "alt": "Vivonne Cabin, option 01, details (sheet A04): 3D construction assemblies of the Uni-Pier and Pryda hanger, the external wall system and the internal wall system. Overview: this stage modelled how the building components connect, using manufacturer specifications, to improve the accuracy of the building model and resolve construction details."
      },
      {
        "src": "assets/images/vivonne-06-schedules.webp",
        "alt": "Vivonne Cabin, option 01: the door and window schedules, beside the general, timber and project notes."
      },
      {
        "src": "assets/images/vivonne-07-compliance.webp",
        "alt": "Vivonne Cabin, option 01, compliance blow-out: an exploded view of the roof, wall and floor systems, each annotated with how it meets the NCC 2022 Housing Provisions and AS 3959, from the corrosion-rated Colorbond roof to the BAL-40 rated cladding."
      },
      {
        "src": "assets/images/vivonne-08-option2-title.webp",
        "alt": "Vivonne Cabin 02: a render of the split-skillion cabin at sunset, two offset roofs over timber-clad, glazed walls on steel piers, with its deck and stair, under the title Vivonne Cabin 02, Building Design & Drafting, and Obinna's contact details."
      },
      {
        "src": "assets/images/vivonne-09-option2.webp",
        "alt": "Vivonne Cabin, option 02: a 3D view of the split-skillion cabin, two offset roofs over the same plan on steel piers, beside the project details and context notes."
      },
      {
        "src": "assets/images/vivonne-10-option2-plans.webp",
        "alt": "Vivonne Cabin, option 02, floor plan and elevations (sheet A06, 1:50): the floor plan with dimensions and room areas, and the north, south, east and west elevations of the split-skillion cabin. Overview: this stage developed the floor plan and elevations, planning internal spaces, positioning doors and windows, establishing dimensions and specifying materials and finishes."
      },
      {
        "src": "assets/images/vivonne-11-option2-section.webp",
        "alt": "Vivonne Cabin, option 02, section and detail (sheet A07): section 01 through the cabin under its skillion roof at 1:25, with a detail at 1:10. Levels: the floor at ±0, natural ground at −1102 and the top of the wall plate at +3000."
      },
      {
        "src": "assets/images/vivonne-12-option2-roof.webp",
        "alt": "Vivonne Cabin, option 02, roof and wall system and tie-down (sheet A08, 1:25): a 3D cut-away of the skillion roof and wall build-up, from the Colorbond Surfmist sheeting at 5° pitch, purlins at 1200 centres and sarking down to the Hardie cavity battens, beside a tie-down detail and its notes to NCC 2022 and AS 1684.2."
      },
      {
        "src": "assets/images/vivonne-13-option2-compliance.webp",
        "alt": "Vivonne Cabin, option 02, compliance blow-out: an exploded view of the split-skillion cabin's roof, wall and floor systems, each annotated with how it meets the NCC 2022 Housing Provisions and AS 3959."
      }
    ]
  },
  {
    "slug": "smith-residence",
    "title": "Smith Residence",
    "discipline": "Architecture · Residential",
    "coverStyle": "image",
    "cover": "assets/images/smith-residence-hero.webp",
    "coverTitle": "Smith\nresidence",
    "frames": [
      {
        "src": "assets/images/smith-residence-1-title.webp",
        "alt": "Smith Residence: a render of the single-storey brick house at golden hour, with its hipped roof, a gabled carport and a gabled entry porch on white columns, under the title Smith Residence, Building Design & Drafting."
      },
      {
        "src": "assets/images/smith-residence-2-site-plan.webp",
        "alt": "Smith Residence, site plan (sheet A01): the house on its lot with the north point, boundaries and notes, beside the site information and the proposal."
      },
      {
        "src": "assets/images/smith-residence-3-overview.webp",
        "alt": "Smith Residence, project overview: two 3D views of the house, one from the entry porch and one from the carport, beside the project details, the context and the list of sheets."
      },
      {
        "src": "assets/images/smith-residence-4-floor-plan.webp",
        "alt": "Smith Residence, floor plan (sheet A03, 1:50): the dimensioned plan of the family room, kitchen, dining, laundry, bathroom, WC and three bedrooms with the carport and deck, beside a colour-coded plan of the rooms."
      },
      {
        "src": "assets/images/smith-residence-5-kitchen.webp",
        "alt": "Smith Residence, floor plan blow-out (sheet A04): two kitchen layout options drawn at a larger scale, with the general notes for the kitchen."
      },
      {
        "src": "assets/images/smith-residence-6-elevations.webp",
        "alt": "Smith Residence, elevations (sheet A05, 1:50): the north, south, east and west elevations, with the brick veneer, roof pitches, carport and porch gables annotated."
      },
      {
        "src": "assets/images/smith-residence-7-section.webp",
        "alt": "Smith Residence, section and detail (sheet A06): a section through the house showing the roof framing on a raft slab, with a 3D detail and a section of the brick veneer wall meeting the slab and paving."
      }
    ]
  },
  {
    "slug": "elizabeth-street",
    "title": "Elizabeth Street",
    "discipline": "Architecture · Residential",
    "coverStyle": "image",
    "cover": "assets/images/elizabeth-hero.webp",
    "coverTitle": "Elizabeth\nstreet",
    "frames": [
      {
        "src": "assets/images/elizabeth-street-a00-site-plan.webp",
        "alt": "Elizabeth Street, site plan (sheet A00, 1:100): fourteen two-storey dwellings in two rows of seven, dwellings 1 to 7 on the north row and 8 to 14 on the south, either side of a 6.0 m wide common driveway, on a 1842.90 m² site of 50.38 m by 36.58 m. Each dwelling has a private open space at the rear: 33.2 m² (minimum dimension 5.12 m) to the north row and 36.9 m² (5.71 m) to the south. Notes mark the gas, electricity and NBN meter enclosure and the kerbside bin pick-up at the street, 1.8 m timber-clad boundary fences and dividing fences between backyards. A table gives the site data per dwelling: site area 96.8 or 100.6 m², a 63.8 m² footprint, site coverage 66% or 63%, soft landscaping 26.8 or 30.6 m², a 33.0 m² share of the common area and one garage park."
      },
      {
        "src": "assets/images/elizabeth-street-a01-landscaping-plan.webp",
        "alt": "Elizabeth Street, landscaping plan (sheet A01, 1:100): the fourteen backyards and the driveway edges planted, with 497.06 m² of soft landscaping (402.32 m² in the backyards, 94.74 m² in the common areas), an average of 28.74 m² per dwelling and 26.97% of the site. One crepe myrtle to each backyard, Lilly Pilly screening hedges, coast rosemary, native fuchsia, coast daisy bush, cushion bush, saltbush and emu bush groundcover, each listed in the legend with its botanical name, size and count. Two existing trees, a cherry laurel and a red flowering gum, are marked to be removed subject to approval; the neighbour's SA blue gum is kept and protected."
      },
      {
        "src": "assets/images/elizabeth-street-a02-ground-floor-plan.webp",
        "alt": "Elizabeth Street, proposed ground floor plan (sheet A02, 1:100): the fourteen dwellings, mirrored in pairs, off the 6.0 m common driveway. Each has a 22 m² single garage, a 12 m² living area and 7 m² dining facing the driveway with planters outside, an 8 m² kitchen, a 3 m² laundry and a powder room, and a backyard of 33.2 m² or 36.92 m² behind. Bin enclosures, letter boxes, the gas and electric meters and visitor parking sit at the street end. A legend of abbreviations and symbols and the general notes run along the bottom."
      },
      {
        "src": "assets/images/elizabeth-street-a03-second-floor-plan.webp",
        "alt": "Elizabeth Street, second floor plan (sheet A03, 1:100): the upper level of each dwelling, with a 13 m² bed 1 and its ensuite, beds 2 and 3, a 14 m² study at the head of the stair and a 4 m² bathroom. Dwellings are mirrored in pairs so stairs and wet areas sit back to back, with the backyards and the common driveway shown below. The legends and general notes run along the bottom."
      },
      {
        "src": "assets/images/elizabeth-street-a04-elevations.webp",
        "alt": "Elizabeth Street, elevations (1:100): the west dwellings front and back and the east dwellings front and back, each a row of seven two-storey terraces, with the levels marked: NGL 0, FFL 150, FCL 2700, FFL-G 2850 and Level 3 at 5400. The fronts show garage doors and entries under 75 mm Hebel PowerPanel walls with timber cladding, landscape planters to the upper windows and the bin storage and palisade boundary fence at the end; the backs show multi-panel sliding glass doors below and double-glazed awning windows above."
      },
      {
        "src": "assets/images/elizabeth-street-a05-3d-view.webp",
        "alt": "Elizabeth Street, 3D view (sheet A05, not to scale): a line drawing from above of the dwelling at the street end of a row. The roof and the upper walls are drawn see-through, showing the stair, bathroom, wardrobe and bedrooms inside. Below, vertical timber cladding wraps the ground floor, with the garage and front door facing the common driveway and planters under the upper windows. The bin enclosure sits beside the side door behind a timber batten fence; the next dwelling continues to the right and the opposite row begins at the lower right."
      }
    ]
  },
  {
    "slug": "blackwood-cafe",
    "title": "Blackwood Cafe",
    "discipline": "Architecture · Hospitality",
    "coverStyle": "image",
    "cover": "assets/images/blackwood-cafe-hero.webp",
    "coverTitle": "Blackwood\ncafe",
    "frames": []
  },
  {
    "slug": "sting-rays",
    "title": "Sting Rays",
    "discipline": "Product design · Eyewear",
    "coverStyle": "dark",
    "cover": "assets/images/sting-rays-render-hero.webp",
    "coverTitle": "Sting\nrays",
    "frames": [
      {
        "src": "assets/images/sting-rays-1-moodboard.webp",
        "alt": "Sting Rays, moodboard: reference images of sculpted sports eyewear and manta rays, with tone swatches in aqua, ivory, blues, coral and green. Inspired by the fluid movement and distinctive anatomy of stingrays, the design explores the intersection of marine biology and futuristic eyewear. The stingray's sweeping wings, streamlined body and elongated tail inform a sculptural silhouette that balances organic movement with aerodynamic precision. Tone: a contrast between aquatic depth and vibrant marine energy; electric blues, iridescent greens and warm metallic golds, balanced by softer ivory and muted olive."
      },
      {
        "src": "assets/images/sting-rays-2-sketching.webp",
        "alt": "Sting Rays, concept sketching: a stingray outline abstracted into construction lines, its wing and tail geometry carried into the frame, front frame variations, temple profiles, side profile development and three-quarter refinement. Process: initial sketches explore the stingray's sweeping wings, tapered tail and fluid body; simplified line studies abstract them into sharp, aerodynamic geometries. The wings inspire the frame's extended contours and the tail the streamlined temples."
      },
      {
        "src": "assets/images/sting-rays-3-cad.webp",
        "alt": "Sting Rays, CAD (Rhino subdivision modelling): wireframe views of the frame and its four parts, the left hand and hinge, the right hand and hinge, the eye frame and bridge, and the detachable lens. Process: the refined sketches were rebuilt in Rhino using SubD, keeping the soft, continuous surfaces while controlling every edge. The temples sweep back like the ray's wings and taper towards the ear like its tail; the hinges sit inside the curve of the frame, and the lens detaches so tints can be swapped."
      },
      {
        "src": "assets/images/sting-rays-4-visualisation.webp",
        "alt": "Sting Rays, visualisation: a close render of the cobalt frame with its amber lining and gold hinge on black, beside the frame in three colourways. Building on the technical sketches, the selected concept is developed into a detailed 3D model, balancing expressive, organic forms with structural precision."
      },
      {
        "src": "assets/images/sting-rays-5-detail.webp",
        "alt": "Sting Rays, visualisation: a close render of the cobalt frame and its gold hinge on black. Through careful surface modelling, the sweeping contours and sculptural transitions are refined into one continuous flow; close-ups focus on the hinge, where the gold accent sits inside the temple."
      }
    ]
  },
  {
    "slug": "super-slides",
    "title": "Super Slides",
    "discipline": "Product design · Footwear",
    "coverStyle": "dark",
    "cover": "assets/images/super-slides-hero.webp",
    "coverClass": "cover__img--centred",
    "coverTitle": "Super\nslides.",
    "frames": [
      {
        "src": "assets/images/super-slides-1-moodboard.webp",
        "alt": "Super Slides, moodboard: reference images of sculpted foam footwear and soft textures, with tone swatches in sage, ivory, powder blue, coral and periwinkle. Exploring the intersection of sculptural form, layered cushioning and contemporary comfort, this moodboard sets the visual and material direction for a soft double-foam slide: organic contours, fluid transitions and exaggerated volumes, with a dual-density foam construction. Tone: muted sage green, warm ivory and powder blue, with vibrant coral, periwinkle and cool lavender."
      },
      {
        "src": "assets/images/super-slides-2-sketching.webp",
        "alt": "Super Slides, concept sketching: standard slide shapes with gripped soles, a thick sole split into two and recombined, and the final double-sole concept. Process: the sketches explore slide shapes, grip patterns and outsole shapes, then split a thick, exaggerated sole into two layers and recombine them. The result is the Super Slide: two layers of cushioning working together, with the layered construction as the defining feature."
      },
      {
        "src": "assets/images/super-slides-3-cad.webp",
        "alt": "Super Slides, CAD: wireframe views of the outsole grip pattern from underneath and above, a side elevation with a foot for scale showing the upper on the double sole, and the lower sole layer separated. Process: the concept was developed in Rhino using SubD, with the upper and the two sole layers modelled as separate components and refined so they come together seamlessly."
      },
      {
        "src": "assets/images/super-slides-4-colourways.webp",
        "alt": "Super Slides, visualisation: the slide in bone, the slide in sage, olive and navy, and a close-up of the rippled sole, on black. Different colourways and soft matte finishes bring out the foam-like material; dark backgrounds and controlled lighting let the form and the double-sole silhouette stand out."
      },
      {
        "src": "assets/images/super-slides-5-render.webp",
        "alt": "Super Slides, visualisation: a close render of the slide in bone on black. The final CAD model was taken into KeyShot; dramatic, high-contrast lighting exaggerates the sculptural curves and the layered sole."
      }
    ]
  },
  {
    "slug": "tangerine",
    "title": "Tangerine",
    "discipline": "Product design · Lighting",
    "coverStyle": "light",
    "cover": "assets/images/tangerine-hero.webp",
    "coverClass": "cover__img--photo",
    "pageClass": "page--tangerine",
    "coverTitle": "Tangerine",
    "frames": [
      {
        "src": "assets/images/tangerine-1-moodboard.webp",
        "alt": "Tangerine, moodboard: lamps and lights in wood, glass and coloured metal, from a branching stand and hanging globes to domed lamps and bent tube lights, with tone swatches in olive, sage, tangerine, coral and yellow. Tangerine started with a simple question: what if light could be picked like fruit? The moodboard gathers objects that sit between lamp and sculpture: soft domes, glowing spheres, bent tubes and stands that grow like branches. The direction: a modular, branch-like stand holding small portable light pods that can be lifted off and carried. Range: fruit-shaped torch pods with +/- controls that dock onto the stand and charge by magnetic contact; olive and sage for the stand, tangerine, coral and warm yellow for the pods."
      },
      {
        "src": "assets/images/tangerine-2-sketching.webp",
        "alt": "Tangerine, brief and sketching: hands holding a fruit-shaped torch light, studies of the pod, and branching modular stands it plugs into. Brief: design a lamp that is more than a fixed light; a stand with detachable light pods, each shaped like a small fruit, that work as hand-held torches and return to the stand to charge. The stand should feel organic, not mechanical, like a branch holding fruit, and be modular and easy to assemble."
      },
      {
        "src": "assets/images/tangerine-3-cad.webp",
        "alt": "Tangerine, CAD sketching: line drawings of the pod in front, side and section views, and the stand built from bent tube segments, labelled detachable pod, pod docked on top, tube collar joint, docking pocket, pod in side pocket and stand base. Process: developed in Rhino using SubD; pockets in the lower and top tubes let a pod dock and charge by magnetic contact, and the wide base keeps the stand stable with both pods attached."
      },
      {
        "src": "assets/images/tangerine-4-colourways.webp",
        "alt": "Tangerine, visualisation: the pod in lilac on black, the pods in lilac, tangerine and soft green, and a close-up of the lilac pod's controls and cap. Each pod was tested across a family of colourways; soft matte finishes make them friendly and tactile, and a white diffuser cap stays constant so they read as one product."
      },
      {
        "src": "assets/images/tangerine-5-stand.webp",
        "alt": "Tangerine, visualisation: the stand rendered on its own in lilac and in tangerine against a clean background, its tube segments reading as one continuous branch, with the joints, pockets and base as quiet details."
      }
    ]
  },
  {
    "slug": "splash-stool",
    "title": "Splash Stool",
    "discipline": "Product design · Furniture",
    "coverStyle": "image",
    "cover": "assets/images/splash-stool-hero.webp",
    "coverTitle": "Splash\nstool",
    "frames": []
  },
  {
    "slug": "snap-pods",
    "title": "Snap Pods",
    "discipline": "Product design · Audio",
    "coverStyle": "image",
    "cover": "assets/images/snap-pods-hero.webp",
    "coverTitle": "Snap\npods",
    "frames": []
  }
];
