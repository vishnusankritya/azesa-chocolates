// B2B brand collaborations — transcribed from the static build's B2B_GROUPS
// (only brands evidenced on @azesa_chocolates posts/reels; each card links to that post).
export type B2bBrand = { name: string; note: string; url: string; img: string };
export type B2bGroup = { title: string; cls: string; brands: B2bBrand[] };

export const B2B_GROUPS: B2bGroup[] = [
  {
    title: "Jewellery",
    cls: "cat-jewellery",
    brands: [
      {
        name: "Tanishq Jewellery",
        note: "Diwali gifting partnership",
        url: "https://www.instagram.com/p/DBgh_esvreK/",
        img: "/b2b/b2b-tanishq.jpg",
      },
      {
        name: "PC Jeweller Katihar",
        note: "Diwali gifting partnership",
        url: "https://www.instagram.com/p/DBWIMPjvVjk/",
        img: "/b2b/b2b-pc-jeweller.jpg",
      },
      {
        name: "Lakshmi Jewellers Katihar",
        note: "“Legacy meets sweetness” — collaboration posts",
        url: "https://www.instagram.com/p/De_QkQsH09D/",
        img: "/b2b/b2b-lakshmi-jewellers.jpg",
      },
      {
        name: "Gahna Jewellers Purnia",
        note: "Festive-season collaboration",
        url: "https://www.instagram.com/p/De_0Gz8K2el/",
        img: "/b2b/b2b-gahna-jewellers.jpg",
      },
      {
        name: "Gopal Soni Jewellers",
        note: "Collaboration posts with AZESA",
        url: "https://www.instagram.com/p/DfXjYAZqAoX/",
        img: "/b2b/b2b-gopal-soni.jpg",
      },
      {
        name: "Puja Jewellers",
        note: "Custom special hamper by AZESA",
        url: "https://www.instagram.com/p/DP8rZ5kgEYE/",
        img: "/b2b/b2b-puja-jewellers.jpg",
      },
      {
        name: "Mahalaxmi Jewellers",
        note: "Mahalaxmi Jewellers × AZESA Chocolates",
        url: "https://www.instagram.com/reel/DfJWH1HINiL/",
        img: "/b2b/b2b-mahalaxmi-jewellers.jpg",
      },
      {
        name: "Radheshyam Soni and Sons Jeweller",
        note: "Cookies collaboration",
        url: "https://www.instagram.com/reel/DfBmkD9K-7x/",
        img: "/b2b/b2b-radheshyam-soni.jpg",
      },
      {
        name: "Swayamvar Katihar",
        note: "Collaboration post with AZESA",
        url: "https://www.instagram.com/p/DfHigHLAfdH/",
        img: "/b2b/b2b-swayamvar.jpg",
      },
    ],
  },
  {
    title: "Automobile",
    cls: "cat-auto",
    brands: [
      {
        name: "Mahakali Hyundai",
        note: "Official gifting partner — an AZESA hamper with every new car",
        url: "https://www.instagram.com/p/DWqHd_ljwIA/",
        img: "/b2b/b2b-mahakali-hyundai.jpg",
      },
      {
        name: "Maa Kamakhya Motors · Royal Enfield",
        note: "AZESA is their gifting partner",
        url: "https://www.instagram.com/reel/DeqYZhtK7yy/",
        img: "/b2b/b2b-maa-kamakhya-royalenfield.jpg",
      },
      {
        name: "JM Honda Katihar",
        note: "Cookies for their bike-launch event",
        url: "https://www.instagram.com/p/DfXjswSq1zk/",
        img: "/b2b/b2b-jm-honda.jpg",
      },
      {
        name: "CN Motors Purnea",
        note: "Collaboration posts with AZESA",
        url: "https://www.instagram.com/p/DeZY0l2H10I/",
        img: "/b2b/b2b-cn-motors.jpg",
      },
      {
        name: "Brajesh Automobile",
        note: "Collaboration posts with AZESA",
        url: "https://www.instagram.com/p/DeVqiFyn84a/",
        img: "/b2b/b2b-brajesh-automobile.jpg",
      },
    ],
  },
  {
    title: "Fitness, Cafés & Retail",
    cls: "cat-retail",
    brands: [
      {
        name: "Vajra Gym",
        note: "Coffee Berry Gud cookies collaboration",
        url: "https://www.instagram.com/reel/DfkcsQmP0aX/",
        img: "/b2b/b2b-vajra-gym.jpg",
      },
      {
        name: "Cafe GP",
        note: "Cafe GP × AZESA Chocolates",
        url: "https://www.instagram.com/reel/DfoJ0fDKal-/",
        img: "/b2b/b2b-cafe-gp.jpg",
      },
      {
        name: "Chaashni, Purnia",
        note: "Rakhi hamper with AZESA chocolates",
        url: "https://www.instagram.com/reel/C-ue54YJRSo/",
        img: "/b2b/b2b-chaashni.jpg",
      },
      {
        name: "Ram Darbar Resort",
        note: "Collaboration with Lakshmi Jewellers Katihar",
        url: "https://www.instagram.com/reel/DTQInVKEiZ6/",
        img: "/b2b/b2b-ram-darbar-resort.jpg",
      },
    ],
  },
  {
    title: "Schools, Events & Community",
    cls: "cat-events",
    brands: [
      {
        name: "GD Goenka Purnea",
        note: "Sold out at their event; hosted their students at AZESA",
        url: "https://www.instagram.com/reel/DekJ-AGh1El/",
        img: "/b2b/b2b-gd-goenka.jpg",
      },
      {
        name: "Scottish Public School",
        note: "Hosted their students at AZESA",
        url: "https://www.instagram.com/p/DSsFyLRFBBK/",
        img: "/b2b/b2b-scottish-public-school.jpg",
      },
      {
        name: "Mayfair Purnea Marathon",
        note: "AZESA cookies at the marathon",
        url: "https://www.instagram.com/reel/DgDS46gKhlv/",
        img: "/b2b/b2b-mayfair-marathon.jpg",
      },
      {
        name: "AZESA Mini Marathon",
        note: "Our own 5 km community run",
        url: "https://www.instagram.com/p/Dg36ybUFJ4-/",
        img: "/b2b/b2b-azesa-mini-marathon.jpg",
      },
    ],
  },
];
