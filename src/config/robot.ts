/**
 * Photos of the robot. Put new files in public/images/robot/ and list them here; the
 * first is the page's main picture. The page labels them as representative, because
 * the robot is still in development.
 */
export const robotImages: { src: string; alt: string; width: number; height: number }[] = [
  {
    src: "/images/robot/robot-white-on-panels.webp",
    alt: "Remote-controlled solar panel cleaning robot with a white body and cleaning head on a solar array",
    width: 1600,
    height: 1088,
  },
  {
    src: "/images/robot/robot-brush-on-rooftop.webp",
    alt: "Tracked solar panel cleaning robot with a wide rotating brush on a rooftop solar plant",
    width: 1100,
    height: 938,
  },
];

/**
 * Every figure here was checked against the linked source. They describe the wider
 * industry and must stay separate from any claim about Madhav's own robot.
 */
export const robotFacts = [
  {
    figure: "At least 3–4%",
    text: "of global solar output is still lost to soiling even with optimised cleaning, costing the industry at least €3–5 billion a year.",
    source: {
      label: "Ilse et al., Joule, 2019",
      href: "https://elib.dlr.de/129424",
    },
  },
  {
    figure: "17–25% or more",
    text: "is how much dust and air pollution can cut solar energy production in regions including northern India, the Arabian Peninsula and eastern China, even with monthly cleaning.",
    source: {
      label: "Bergin et al., Environmental Science & Technology Letters, 2017",
      href: "https://techxplore.com/news/2017-06-air-pollution-shadow-solar-energy.pdf",
    },
  },
  {
    figure: "Every day, or on demand",
    text: "Robotic solutions can clean solar panels this often, without any substantial human intervention.",
    source: {
      label: "Renewable Watch, 2019",
      href: "https://renewablewatch.in/2019/06/29/robots-at-work/",
    },
  },
  {
    figure: "2,000 robots",
    text: "were planned for five sites at the Bhadla Solar Park in Rajasthan, cleaning daily and managed remotely. Robotic cleaning is already at work at large plants in India.",
    source: {
      label: "pv magazine India, 2018",
      href: "https://www.pv-magazine-india.com/2018/07/03/ecoppia-to-deploy-2000-robots-at-bhadla-solar-park-in-rajasthan-interview/",
    },
  },
];

export const robotFaqs = [
  {
    question: "When will the solar panel cleaning robot be available?",
    answer:
      "It is in development now and we have not announced a launch date yet. Register your interest on WhatsApp and we will tell you as soon as it is ready.",
  },
  {
    question: "How is the robot controlled?",
    answer:
      "It is designed to be operated by remote control, so the operator can stay off the panels and steer it along the row.",
  },
  {
    question: "Can I clean my panels automatically until the robot launches?",
    answer:
      "Yes. Our sprinkler systems clean panels automatically on a timer today, and our water-fed telescopic brushes handle manual cleaning from a safe distance.",
  },
];
