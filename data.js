/* VivahaAR Atelier — Reconciled Studio Dataset */
window.STUDIO_DATA = (() => {
  const studio = {
    name: 'VivahaAR',
    portalLabel: 'Vendor Portal',
    owner: 'Arjun Mehra',
    business: 'Mehra Digital Studio',
    initials: 'AM',
    credits: 350,
    enquiriesCount: 11,
    enquiriesWindow: 'New leads this month',
    city: 'Mumbai',
    gstin: '27AABCM4821D1Z9',
    customDomain: 'invites.mehrastudio.in',
    whatsappNumber: '+91 98204 71200'
  };

  const templates = [
    {
      id: 'royal-wedding',
      name: 'Royal Wedding',
      cardHeading: 'Wedding Invitation',
      category: 'Wedding',
      community: 'Hindu',
      style: 'Traditional',
      format: 'Invitation Link',
      price: 499,
      languages: ['English', 'Hindi', 'Marathi'],
      theme: 'espresso-gold',
      art: 'leaves-left',
      defaults: {
        occasion: 'Wedding Invitation',
        headline: 'Rohit & Priya',
        subtitle: 'Together with their families, request the honour of your presence at their wedding',
        date: '2026-12-28',
        time: '19:00',
        venue: 'Taj Lands End, Bandra West, Mumbai',
        note: 'Traditional Indian or Formal Evening Attire',
        rsvp: '+91 98765 43210',
        language: 'English'
      }
    },
    {
      id: 'classic-nikah',
      name: 'Classic Nikah',
      cardHeading: 'Nikah Invitation',
      category: 'Nikah',
      community: 'Muslim',
      style: 'Minimal',
      format: 'Invitation Link',
      price: 399,
      languages: ['English', 'Urdu', 'Hindi'],
      theme: 'taupe-lantern',
      art: 'lanterns',
      defaults: {
        occasion: 'Nikah Ceremony',
        headline: 'Zaid & Ayesha',
        subtitle: 'With the blessings of the Almighty, our families invite you to the Nikah & Walima',
        date: '2027-01-17',
        time: '19:30',
        venue: 'The Taj Mahal Palace, Colaba, Mumbai',
        note: 'Nikah at 19:30 · Dinner served at 21:00',
        rsvp: '+91 98204 51200',
        language: 'English'
      }
    },
    {
      id: 'elegant-engagement',
      name: 'Elegant Engagement',
      cardHeading: 'Engagement Invitation',
      category: 'Engagement',
      community: 'Hindu',
      style: 'Floral',
      format: 'Invitation Link',
      price: 449,
      languages: ['English', 'Hindi', 'Gujarati'],
      theme: 'sage-botanical',
      art: 'leaves-left',
      defaults: {
        occasion: 'Ring Ceremony & Soiree',
        headline: 'Neha & Aditya',
        subtitle: 'Join us for an evening of rings, champagne toasts, and celebration',
        date: '2027-01-10',
      time: '18:30',
        venue: 'Four Seasons Garden Terrace, Worli, Mumbai',
        note: 'Pastel Cocktail Attire',
        rsvp: '+91 98192 33410',
        language: 'English'
      }
    },
    {
      id: 'birthday-celebration',
      name: 'Birthday Celebration',
      cardHeading: 'Birthday Invitation',
      category: 'Birthday',
      community: 'Modern',
      style: 'Vibrant',
      format: 'Invitation Link',
      price: 349,
      languages: ['English', 'Hindi', 'Marathi'],
      theme: 'blush-floral',
      art: 'blossom-right',
      defaults: {
        occasion: 'Birthday Celebration',
        headline: 'Aanya Turns Twenty-Five',
        subtitle: 'Come raise a glass with music, desserts, and sunlit terrace vibes',
        date: '2027-01-24',
        time: '20:00',
        venue: 'Soho House Rooftop, Juhu, Mumbai',
        note: 'Dress Code: Soft Ivory & Blush',
        rsvp: '+91 98219 45011',
        language: 'English'
      }
    },
    {
      id: 'ar-wedding-book',
      name: 'AR Wedding Book',
      cardHeading: 'Royal AR Wedding',
      category: 'Wedding',
      community: 'Hindu',
      style: 'Royal',
      format: 'AR Link',
      price: 7499,
      languages: ['English', 'Hindi', 'Marathi'],
      theme: 'ivory-garnet',
      art: 'arch',
      defaults: {
        occasion: 'AR Wedding Experience',
        headline: 'Rohit & Priya Sharma',
        subtitle: 'Join us for our wedding celebration and open the camera for a personalised welcome',
        date: '2026-12-28',
        time: '19:00',
        venue: 'Taj Lands End, Bandra West, Mumbai',
        note: 'Open the camera experience from your invitation',
        rsvp: '+91 98765 43210',
        language: 'English'
      }
    },
    {
      id: 'anand-karaj-bliss',
      name: 'Anand Karaj Bliss',
      cardHeading: 'Anand Karaj',
      category: 'Wedding',
      community: 'Sikh',
      style: 'Traditional',
      format: 'Invitation Link',
      price: 2199,
      languages: ['English', 'Punjabi', 'Hindi'],
      theme: 'emerald-gold',
      art: 'crest',
      defaults: {
        occasion: 'Anand Karaj & Reception',
        headline: 'Manav & Karan Gill',
        subtitle: 'Request the pleasure of your company for the sacred Anand Karaj ceremony',
        date: '2027-01-21',
        time: '10:30',
        venue: 'JW Marriott Grand Ballroom, Chandigarh',
        note: 'Followed by Guru Ka Langar & Afternoon Reception',
        rsvp: '+91 98234 56789',
        language: 'Punjabi'
      }
    },
    {
      id: 'corporate-summit',
      name: 'Corporate Summit',
      cardHeading: 'Leadership Summit',
      category: 'Corporate',
      community: 'Corporate',
      style: 'Executive',
      format: 'Invitation Link',
      price: 3299,
      languages: ['English'],
      theme: 'obsidian-champagne',
      art: 'geometric',
      defaults: {
        occasion: 'Annual Company Summit',
        headline: 'Vanguard Horizon 2027',
        subtitle: 'Meridian Technologies India invites you to our keynote & executive gala',
        date: '2027-02-09',
        time: '18:30',
        venue: 'Jio World Convention Centre, BKC, Mumbai',
        note: 'Business Formal · Digital QR Pass at Atrium Desk',
        rsvp: '+91 99201 34810',
        language: 'English'
      }
    },
    {
      id: 'champagne-sovereign',
      name: 'Champagne Sovereign',
      cardHeading: 'Executive AR Gala',
      category: 'Corporate',
      community: 'Corporate',
      style: 'Minimal',
      format: 'AR Link',
      price: 7499,
      languages: ['English', 'Hindi'],
      theme: 'alabaster-bronze',
      art: 'geometric',
      defaults: {
        occasion: 'AR Product Showcase',
        headline: 'Aurelia Private Preview',
        subtitle: 'An intimate evening unveiling our Autumn architectural collection in AR',
        date: '2027-01-30',
        time: '20:00',
        venue: 'The Oberoi Rooftop Pavilion, New Delhi',
        note: 'Black Tie Optional · Valet at North Portico',
        rsvp: '+91 98112 77420',
        language: 'English'
      }
    },
    {
      id: 'little-star',
      name: 'Little Star',
      cardHeading: 'Baby Shower & Naming',
      category: 'Baby Shower',
      community: 'Hindu',
      style: 'Floral',
      format: 'Invitation Link',
      price: 1299,
      languages: ['Marathi', 'English', 'Hindi'],
      theme: 'cream-botanical',
      art: 'blossom-right',
      defaults: {
        occasion: 'Baby Shower & Naming',
        headline: 'Baby Deshmukh Naming',
        subtitle: 'Neha & Siddharth Deshmukh welcome you to bless our little star',
        date: '2026-12-20',
        time: '16:30',
        venue: 'The Grand Lawn, Powai, Mumbai',
        note: 'Traditional or Pastel Indian Wear · Naming at 17:15',
        rsvp: '+91 97022 66778',
        language: 'Marathi'
      }
    },
    {
      id: 'griha-shanti',
      name: 'Griha Shanti',
      cardHeading: 'Griha Pravesh Puja',
      category: 'Festive',
      community: 'Hindu',
      style: 'Traditional',
      format: 'Invitation Link',
      price: 1499,
      languages: ['Gujarati', 'Hindi', 'Marathi', 'English'],
      theme: 'saffron-ivory',
      art: 'arch',
      defaults: {
        occasion: 'Griha Pravesh & Puja',
        headline: 'Patel Residence Blessing',
        subtitle: 'Suresh & Asha Patel invite you for morning Griha Shanti Puja and lunch',
        date: '2027-01-08',
        time: '09:30',
        venue: '402 Sea Breeze Residences, Worli, Mumbai',
        note: 'Purnahuti at 11:30 followed by traditional Gujarati thali',
        rsvp: '+91 98207 11904',
        language: 'Gujarati'
      }
    },
    {
      id: 'velvet-starlight',
      name: 'Velvet Starlight',
      cardHeading: 'Milestone Birthday',
      category: 'Birthday',
      community: 'Modern',
      style: 'Minimal',
      format: 'AR Link',
      price: 4999,
      languages: ['English', 'Hindi'],
      theme: 'midnight-rose',
      art: 'stars',
      defaults: {
        occasion: '30th Milestone Birthday',
        headline: 'Kavya Turns Thirty',
        subtitle: 'Join us under the lantern terrace for music, tapas, and AR guest memories',
        date: '2027-01-14',
        time: '20:30',
        venue: 'Soho House Terrace, Juhu, Mumbai',
        note: 'Cocktail Chic · No boxed gifts, your presence is plenty',
        rsvp: '+91 98219 45011',
        language: 'English'
      }
    },
    {
      id: 'botanical-peach',
      name: 'Botanical Peach Brunch',
      cardHeading: 'First Birthday',
      category: 'Birthday',
      community: 'Modern',
      style: 'Floral',
      format: 'Invitation Link',
      price: 1299,
      languages: ['English', 'Marathi', 'Gujarati'],
      theme: 'peach-linen',
      art: 'blossom-right',
      defaults: {
        occasion: 'First Birthday Celebration',
        headline: 'Aarav Turns One',
        subtitle: 'Rohan & Meera Kapoor invite you for a sunlit garden brunch & cake cutting',
        date: '2027-02-02',
        time: '11:30',
        venue: 'Gallops Lawns, Mahalaxmi Racecourse, Mumbai',
        note: 'Pastel Garden Attire · Kids art corner opens at 12:00',
        rsvp: '+91 97654 21098',
        language: 'English'
      }
    }
  ];

  const orders = [
    {
      id: 'ORD-7841',
      client: 'Rohit & Priya Sharma',
      phone: '+91 98765 43210',
      email: 'rohit.sharma@gmail.com',
      occasion: 'Wedding Ceremony',
      category: 'Wedding',
      product: 'Common AR',
      packageTier: 'Signature AR',
      templateId: 'ar-wedding-book',
      templateName: 'AR Wedding Book',
      language: 'English',
      date: '2026-12-28',
      venue: 'Taj Lands End, Bandra West',
      amount: 7499,
      platformCharge: 899,
      payment: 'Paid',
      status: 'Live',
      deliveryStatus: 'Delivered',
      updated: '1 day ago',
      created: 'Dec 12, 2026',
      link: 'vivahaar.in/ar/priya-rohit',
      qrCode: 'QR-7841',
      photosCount: 12,
      videoCount: 2,
      music: 'Shehnai Serenity'
    },
    {
      id: 'ORD-7843',
      client: 'Manav & Karan Gill',
      phone: '+91 98234 56789',
      email: 'manav.gill@outlook.com',
      occasion: 'Anand Karaj & Reception',
      category: 'Wedding',
      product: 'Invite Link',
      packageTier: 'Standard',
      templateId: 'anand-karaj-bliss',
      templateName: 'Anand Karaj Bliss',
      language: 'Punjabi',
      date: '2027-01-21',
      venue: 'JW Marriott Grand Ballroom, Chandigarh',
      amount: 2199,
      platformCharge: 264,
      payment: 'Partial',
      status: 'Delivered',
      deliveryStatus: 'Delivered',
      updated: '3 hours ago',
      created: 'Dec 14, 2026',
      link: 'vivahaar.in/manav-karan',
      qrCode: 'QR-7843',
      photosCount: 8,
      videoCount: 1,
      music: 'Dilbar Sangeet'
    },
    {
      id: 'ORD-7844',
      client: 'Suresh Patel',
      phone: '+91 98207 11904',
      email: 'suresh.patel@yahoo.in',
      occasion: 'Griha Pravesh & Puja',
      category: 'Festive',
      product: 'Invite Link',
      packageTier: 'Standard',
      templateId: 'griha-shanti',
      templateName: 'Griha Shanti',
      language: 'Gujarati',
      date: '2027-01-08',
      venue: 'Sea Breeze Residences, Worli',
      amount: 1499,
      platformCharge: 180,
      payment: 'Paid',
      status: 'Draft',
      deliveryStatus: 'Not delivered',
      updated: '5 hours ago',
      created: 'Dec 15, 2026',
      link: 'vivahaar.in/patel-griha-shanti',
      qrCode: 'QR-7844',
      photosCount: 4,
      videoCount: 0,
      music: 'Morning Flute'
    },
    {
      id: 'ORD-7845',
      client: 'Neha Deshmukh',
      phone: '+91 97022 66778',
      email: 'neha.d@gmail.com',
      occasion: 'Baby Shower & Naming',
      category: 'Baby Shower',
      product: 'Invite Link',
      packageTier: 'Standard',
      templateId: 'little-star',
      templateName: 'Little Star',
      language: 'Marathi',
      date: '2026-12-20',
      venue: 'The Grand Lawn, Powai',
      amount: 1299,
      platformCharge: 156,
      payment: 'Paid',
      status: 'Draft',
      deliveryStatus: 'Not delivered',
      updated: '2 hours ago',
      created: 'Dec 16, 2026',
      link: 'invite.app/mehra/deshmukh-naming',
      qrCode: 'QR-7845',
      photosCount: 6,
      videoCount: 1,
      music: 'Golden Hours'
    },
    {
      id: 'ORD-7846',
      client: 'Vikram Iyer',
      phone: '+91 99201 34810',
      email: 'vikram.iyer@meridiantech.in',
      occasion: 'Annual Leadership Summit',
      category: 'Corporate',
      product: 'Invite Link',
      packageTier: 'Enterprise',
      templateId: 'corporate-summit',
      templateName: 'Corporate Summit',
      language: 'English',
      date: '2027-02-09',
      venue: 'Jio World Convention Centre, BKC',
      amount: 3299,
      platformCharge: 396,
      payment: 'Paid',
      status: 'Delivered',
      deliveryStatus: 'Delivered',
      updated: '4 days ago',
      created: 'Dec 10, 2026',
      link: 'vivahaar.in/vanguard-2027',
      qrCode: 'QR-7846',
      photosCount: 5,
      videoCount: 1,
      music: 'Minimal Piano'
    },
    {
      id: 'ORD-7847',
      client: 'Kavya Nair',
      phone: '+91 98219 45011',
      email: 'kavya.nair@studio-k.in',
      occasion: '30th Milestone Birthday',
      category: 'Birthday',
      product: 'Invite Link',
      packageTier: 'Standard',
      templateId: 'velvet-starlight',
      templateName: 'Velvet Starlight',
      language: 'English',
      date: '2027-01-14',
      venue: 'Soho House Terrace, Juhu',
      amount: 1499,
      platformCharge: 180,
      payment: 'Paid',
      status: 'Live',
      deliveryStatus: 'Delivered',
      updated: 'Yesterday',
      created: 'Dec 11, 2026',
      link: 'vivahaar.in/kavya-thirty',
      qrCode: 'QR-7847',
      photosCount: 7,
      videoCount: 1,
      music: 'Midnight Jazz'
    }
  ];

  const publishedInvites = [
    {
      id: 'VVR10248',
      title: 'Priya & Rohit',
      occasion: 'Wedding',
      dateLabel: '05 Dec 2026, 7:00 PM',
      phone: '+91 98765 43210',
      orderId: 'ORD-7841',
      templateId: 'royal-wedding',
      link: 'vivahaar.in/priya-rohit',
      arLink: 'vivahaar.in/ar/priya-rohit',
      arStatus: 'Active',
      views: 412,
      rsvps: 184
    },
    {
      id: 'VVR10207',
      title: 'Aanya & Kunal',
      occasion: 'Wedding',
      dateLabel: '21 Jan 2027, 6:30 PM',
      phone: '+91 98234 56789',
      orderId: 'ORD-87452',
      templateId: 'anand-karaj-bliss',
      link: 'vivahaar.in/aanya-kunal',
      arLink: 'vivahaar.in/ar/aanya-kunal',
      arStatus: 'Active',
      views: 289,
      rsvps: 126
    },
    {
      id: 'VVR10312',
      title: 'Mehndi Ceremony',
      occasion: 'Wedding',
      dateLabel: '14 Feb 2027, 4:00 PM',
      phone: '+91 97654 21098',
      orderId: 'ORD-65239',
      templateId: 'botanical-peach',
      link: 'vivahaar.in/mehndi',
      arLink: 'vivahaar.in/ar/mehndi-ar',
      arStatus: 'Active',
      views: 196,
      rsvps: 92
    },
    {
      id: 'VVR10329',
      title: 'Vanguard Horizon 2027',
      occasion: 'Corporate',
      dateLabel: '09 Feb 2027, 6:30 PM',
      phone: '+91 99201 34810',
      orderId: 'ORD-7846',
      templateId: 'corporate-summit',
      link: 'vivahaar.in/vanguard-2027',
      arLink: 'vivahaar.in/ar/vanguard-2027',
      arStatus: 'Draft',
      views: 540,
      rsvps: 318
    },
    {
      id: 'VVR10341',
      title: 'Kavya Turns Thirty',
      occasion: 'Birthday',
      dateLabel: '14 Jan 2027, 8:30 PM',
      phone: '+91 98219 45011',
      orderId: 'ORD-7847',
      templateId: 'velvet-starlight',
      link: 'vivahaar.in/kavya-thirty',
      arLink: 'vivahaar.in/ar/kavya-thirty',
      arStatus: 'Active',
      views: 118,
      rsvps: 64
    }
  ];

  const monthlyOrders = [
    { label: 'Jul', value: 4 },
    { label: 'Aug', value: 7 },
    { label: 'Sep', value: 5 },
    { label: 'Oct', value: 9 },
    { label: 'Nov', value: 8 },
    { label: 'Dec', value: 6 }
  ];

  const ocrPresets = [
    {
      id: 'ocr-wedding',
      filename: 'Sharma_Wedding_Card_Scan.jpg',
      fileMeta: 'JPG · 1.8 MB · Detected Hindi & English',
      recommendedTemplate: 'royal-wedding',
      extracted: [
        { field: 'Event Category', key: 'occasion', value: 'Wedding Ceremony', confidence: '99%' },
        { field: 'Couple / Headline', key: 'headline', value: 'Ishaan & Tara', confidence: '98%' },
        { field: 'Host Note', key: 'subtitle', value: 'Together with Smt. Meenakshi & Shri Vivek Malhotra, invite you to their wedding', confidence: '95%' },
        { field: 'Event Date', key: 'date', value: '2027-02-18', confidence: '99%' },
        { field: 'Ceremony Time', key: 'time', value: '19:30', confidence: '97%' },
        { field: 'Venue', key: 'venue', value: 'Umaid Bhawan Palace Gardens, Jodhpur', confidence: '96%' },
        { field: 'RSVP Contact', key: 'rsvp', value: '+91 98290 44120', confidence: '98%' },
        { field: 'Attire / Note', key: 'note', value: 'Royal Heritage Ethnic · Baraat assembly at 18:30', confidence: '92%' }
      ]
    },
    {
      id: 'ocr-corporate',
      filename: 'Meridian_Annual_Summit_Brief.pdf',
      fileMeta: 'PDF · 420 KB · 2 pages scanned',
      recommendedTemplate: 'corporate-summit',
      extracted: [
        { field: 'Event Category', key: 'occasion', value: 'Company Leadership Summit', confidence: '99%' },
        { field: 'Event Title', key: 'headline', value: 'Meridian Nexus 2027', confidence: '98%' },
        { field: 'Subtitle', key: 'subtitle', value: 'Keynote address, partner awards, and executive dinner hosted by Meridian India', confidence: '96%' },
        { field: 'Event Date', key: 'date', value: '2027-03-04', confidence: '99%' },
        { field: 'Start Time', key: 'time', value: '17:00', confidence: '98%' },
        { field: 'Venue', key: 'venue', value: 'The St. Regis Astor Ballroom, Lower Parel, Mumbai', confidence: '97%' },
        { field: 'RSVP Contact', key: 'rsvp', value: '+91 22 6162 8000', confidence: '95%' },
        { field: 'Pass Note', key: 'note', value: 'Business Formal · Badge pickup opens at 16:15', confidence: '94%' }
      ]
    },
    {
      id: 'ocr-birthday',
      filename: 'Rhea_Birthday_Handwritten_Note.png',
      fileMeta: 'PNG · 940 KB · Handwriting OCR',
      recommendedTemplate: 'birthday-celebration',
      extracted: [
        { field: 'Event Category', key: 'occasion', value: '25th Birthday Soiree', confidence: '97%' },
        { field: 'Honoree / Headline', key: 'headline', value: 'Rhea Turns Twenty-Five', confidence: '96%' },
        { field: 'Subtitle', key: 'subtitle', value: 'Cocktails, vinyl sets, and late-night desserts by the bay', confidence: '93%' },
        { field: 'Event Date', key: 'date', value: '2027-01-24', confidence: '98%' },
        { field: 'Start Time', key: 'time', value: '21:00', confidence: '96%' },
        { field: 'Venue', key: 'venue', value: 'Dome InterContinental, Marine Drive, Mumbai', confidence: '95%' },
        { field: 'RSVP Contact', key: 'rsvp', value: '+91 98201 88340', confidence: '97%' },
        { field: 'Dress Code', key: 'note', value: 'Monochrome Evening · Please RSVP by Jan 15', confidence: '91%' }
      ]
    }
  ];

  for(const tpl of templates)Object.assign(tpl.defaults,{bride:'',groom:'',hosts:'',community:'',schedule:'[]',brideParents:'',groomParents:'',mainNote:'',directions:'',venueNote:'',mediaRef:'',guestNameEnabled:''});
  // Explicitly fictional delivered examples for the dashboard demo, not submitted customer orders.
  const customExamples=[
    {id:'DEMO-CUSTOM-LINK',title:'Neha & Aditya Verma',product:'Custom Invitation Link',templateId:'royal-wedding',price:8999,ar:false,date:'2027-01-21'},
    {id:'DEMO-CUSTOM-AR',title:'Sneha & Raghav Mehta',product:'Custom AR Link',templateId:'ar-wedding-book',price:9499,ar:true,date:'2027-02-14'}
  ];
  for(const sample of customExamples){
    const tpl=templates.find(t=>t.id===sample.templateId);
    const fields={...tpl.defaults,headline:sample.title,date:sample.date,time:'19:00',venue:'Sample venue (demo)',rsvp:'',note:'Fictional invitation demo',subtitle:'You are cordially invited',bride:'',groom:'',hosts:'',schedule:'[]'};
    orders.push({id:sample.id,client:sample.title,phone:'',email:'',occasion:'Wedding Ceremony',category:'Wedding',product:sample.product,packageTier:'Custom demo',templateId:tpl.id,templateName:tpl.name,language:'English',date:sample.date,venue:fields.venue,amount:sample.price,platformCharge:Math.round(sample.price*.12),payment:'Demo',status:'Delivered',deliveryStatus:'Delivered',updated:'Demo sample',created:'Dec 01, 2026',qrCode:'QR-'+sample.id,photosCount:0,videoCount:0,music:'None',fields,demoCustom:true,customOrder:true});
    publishedInvites.push({id:'INV-'+sample.id,orderId:sample.id,title:sample.title,occasion:'Wedding',templateId:tpl.id,dateLabel:sample.date+' · 7:00 PM',phone:'',arStatus:sample.ar?'Active':null,views:0,rsvps:0,fields,demoCustom:true});
  }
  const liveCount = orders.filter((o) => o.status === 'Live').length;
  const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;
  const draftCount = orders.filter((o) => o.status === 'Draft').length;
  console.assert(liveCount + deliveredCount + draftCount === orders.length, 'Order status counts must reconcile to total orders');
  orders.forEach((o) => {
    console.assert(o.amount - o.platformCharge > 0, `Order ${o.id} earnings must be positive`);
  });

  return {
    studio,
    templates,
    orders,
    publishedInvites,
    monthlyOrders,
    ocrPresets
  };
})();
