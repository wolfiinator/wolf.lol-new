// ============================================================
//  EDIT THIS FILE TO CUSTOMIZE YOUR PAGE
// ============================================================
window.CONFIG = {
  name: "furnam !",

  // Bio lines cycle with a typewriter effect
  bio: [
    "the best oat.",
    "love you all :)",
    "thanks for visiting!"
  ],

  // Accent colour (glow, borders, particles)
  accent: "#f97316",

  splashText: "welcome!",
  volume: 0.3,
  useBanner: false, // banner is no longer used in the new layout

  // Shows "local time: ..." on the card. Leave "" to use the visitor's own time zone,
  // or set e.g. "America/Chicago" to always show yours.
  timeZone: "",

  // Number shown in the views pill (counts up on load)
  views: 7927,

  // Live Discord widget (uses the free Lanyard API).
  // 1) Join https://discord.gg/lanyard  2) paste your numeric Discord user ID here.
  // Leave "" to hide the widget.
  discordId: "",

  // Particle effect: "embers" floating up
  particles: true,

  // Links. "icon" is a Simple Icons slug (https://simpleicons.org)
  links: [
    { label: "Spotify",   url: "https://open.spotify.com/user/31lez5xyleoiud5hvbqgt5mgfwzq", icon: "spotify", iconOnly: true },
    { label: "TikTok",    url: "https://tiktok.com/@c0smicc2",  icon: "tiktok",    iconOnly: true },
    { label: "YouTube",   url: "https://youtube.com/@1dextorr", icon: "youtube",   iconOnly: true }
  ],

  // "more" page. Each category becomes a tab; each item becomes a chip with an
  // image + description. Put images in assets/interests/ (image is optional).
  interests: [
    {
      category: "Movies/Shows",
      items: [
        { title: "Beastars", image: "assets/interests/beastars.jpg",
          desc: "In this anthropomorphic world, gentle wolf Legoshi struggles with instinct, identity, and love after a classmate's murder deepens the divide between carnivores and herbivores at Cherryton Academy." },
        { title: "Fantastic Mr. Fox", image: "assets/interests/fantastic-mr-fox.jpg",
          desc: "A clever fox returns to stealing from three ruthless farmers, pulling his family and entire animal community into a stylish, hilarious underground survival heist." }
      ]
    },
    {
      category: "Characters",
      items: [
        { title: "Legoshi (Beastars)", image: "assets/interests/beastars.jpg",
          desc: "Legoshi is quiet, gentle, and intense in a way that feels real. His story about self-control and identity makes him one of the most memorable characters in Beastars." }
      ]
    },
    {
      category: "VR",
      items: [
        { title: "VRChat", image: "assets/interests/vrchat.jpg",
          desc: "A social virtual reality platform where users interact through custom 3D avatars in user-created worlds." },
        { title: "ChilloutVR", image: "assets/interests/chilloutvr.jpg",
          desc: "A social sandbox game enabling players and content creators to create, share and explore content in a massive multiplayer metaverse." }
      ]
    }
  ]
};
