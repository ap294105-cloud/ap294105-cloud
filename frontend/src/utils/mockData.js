export const MOCK_STUDY_PACKAGE = {
  guide: {
    summary: "Photosynthesis is the fundamental biological process that powers life on Earth by converting light energy into chemical energy. It occurs within specialized plant organelles called chloroplasts, which house the green pigment chlorophyll. The overall balanced chemical equation is:\n\n$$6CO_2 + 6H_2O + \\text{Light Energy} \\rightarrow C_6H_{12}O_6 + 6O_2$$\n\nThis process is split into the Light-Dependent Reactions (producing oxygen, ATP, and NADPH in thylakoid membranes) and the Calvin Cycle (converting carbon dioxide into glucose in the stroma).",
    keyConcepts: [
      {
        concept: "Chloroplast",
        definition: "The double-membrane organelle inside plant cells where photosynthesis occurs.",
        explanation: "Think of it as a solar-powered sugar factory inside the plant cells."
      },
      {
        concept: "Calvin Cycle",
        definition: "The light-independent reactions of photosynthesis that fix carbon dioxide into glucose.",
        explanation: "A series of molecular assembly lines that use ATP and NADPH to glue CO2 molecules together into sugar."
      },
      {
        concept: "Light-Dependent Reactions",
        definition: "The initial stage of photosynthesis where solar energy is captured and stored as ATP and NADPH.",
        explanation: "Like solar panels charging up chemical batteries (ATP/NADPH) while releasing oxygen gas."
      }
    ],
    bulletPoints: [
      "Light energy is absorbed specifically by the pigment chlorophyll.",
      "Water photolysis splits $H_2O$ to release $O_2$ protons and electrons.",
      "The chemical formula for glucose is $C_6H_{12}O_6$.",
      "ATP acts as the primary energy currency of the cell."
    ],
    studyTips: [
      "Remember that 'Photo' means light and 'Synthesis' means to put together.",
      "Use the mnemonic: **L**ight reactions charge the **B**atteries, **C**alvin builds the **S**ugar."
    ]
  },
  mindmap: {
    nodes: [
      { id: "root", label: "Photosynthesis", type: "root", description: "Harnessing light energy to build sugars." },
      { id: "n1", label: "Light Reactions", type: "topic", description: "Takes place in thylakoid membranes." },
      { id: "n2", label: "Calvin Cycle", type: "topic", description: "Takes place in the stroma." },
      { id: "n3", label: "Chlorophyll", type: "detail", description: "Green pigment that absorbs light." },
      { id: "n4", label: "ATP & NADPH", type: "detail", description: "Chemical energy carriers." },
      { id: "n5", label: "Glucose", type: "detail", description: "The final 6-carbon sugar output." }
    ],
    edges: [
      { source: "root", target: "n1" },
      { source: "root", target: "n2" },
      { source: "n1", target: "n3" },
      { source: "n1", target: "n4" },
      { source: "n2", target: "n5" }
    ]
  },
  flashcards: [
    { id: "fc1", question: "What is the general chemical formula for Glucose?", answer: "$C_6H_{12}O_6$" },
    { id: "fc2", question: "Where do the Light-Dependent Reactions occur?", answer: "In the thylakoid membranes of the chloroplasts." },
    { id: "fc3", question: "What gas is released as a byproduct during photolysis?", answer: "Oxygen ($O_2$)" }
  ],
  quiz: [
    {
      id: "q1",
      question: "Which pigment absorbs blue and red wavelengths of light during photosynthesis?",
      options: ["Carotenoid", "Chlorophyll", "Anthocyanin", "Hemoglobin"],
      correctAnswer: 1,
      explanation: "Chlorophyll is the primary pigment that absorbs red and blue light, reflecting green light."
    },
    {
      id: "q2",
      question: "What is the primary role of the Calvin Cycle?",
      options: ["Release Oxygen", "Absorb sunlight", "Fix Carbon Dioxide into Glucose", "Split water molecules"],
      correctAnswer: 2,
      explanation: "The Calvin Cycle is light-independent and focuses on carbon fixation to synthesize glucose."
    }
  ]
};

export const MOCK_ESSAY_GRADE = {
  grade: 85,
  accuracyScore: 90,
  detailScore: 80,
  clarityScore: 85,
  feedback: "Your essay response is structurally clear and correctly identifies the main stages of photosynthesis. You accurately explained that light-dependent reactions occur in the thylakoid membranes and split water to release oxygen. To achieve a higher score, you should elaborate more on the specific role of Rubisco in carbon fixation and explain the conversion steps of ATP and NADPH within the stroma.",
  modelAnswer: "Photosynthesis is split into two primary phases: Light Reactions and the Calvin Cycle. Light reactions occur in the thylakoids, where chlorophyll absorbs photons, splitting $H_2O$ (photolysis) to release oxygen and generate ATP and NADPH. These energy carriers move to the stroma, where the Calvin Cycle uses the enzyme Rubisco to fix CO2 into glyceraldehyde-3-phosphate (G3P), which eventually synthesizes glucose ($C_6H_{12}O_6$).",
  recommendations: [
    "Mention the enzyme Rubisco when discussing carbon fixation.",
    "Elaborate on how ATP and NADPH are oxidized back into ADP and NADP+.",
    "Highlight the physical structure differences between stroma and thylakoids."
  ]
};

export const MOCK_MNEMONICS = [
  {
    term: "Photosynthesis Stages",
    acronym: "L.B. C.S.",
    phrase: "Light Batteries, Calvin Sugar",
    description: "Helps you recall that Light reactions charge the ATP/NADPH batteries, while the Calvin Cycle constructs the Glucose sugar."
  },
  {
    term: "Inputs of Photosynthesis",
    acronym: "W.C.S.",
    phrase: "Water, Carbon, Sunlight",
    description: "The three raw ingredients plants need to initiate sugar building."
  }
];

export const MOCK_CHAT_REPLY = "That is an excellent question! In photosynthesis, the photolysis of water molecules is critical because it provides the electrons needed to replace those lost by chlorophyll in Photosystem II. This reaction also releases oxygen ($O_2$) as a byproduct and generates hydrogen ions ($H^+$) that build the proton gradient across the thylakoid membrane, driving ATP synthesis. Let me know if you would like me to explain this step-by-step!";
