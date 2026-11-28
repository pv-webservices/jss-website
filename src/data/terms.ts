export type TermsLang = 'en' | 'hi';

export interface TermsSection {
  id: string;
  title: string;
  subtitle?: string;
  paragraphs?: string[];
  items?: string[];
  note?: { label: string; text: string };
  closing?: string[];
}

export interface TermsCopy {
  heading: string;
  services: string;
  companyHeading: string;
  contactLabel: string;
  whatsappLabel: string;
  sections: TermsSection[];
}

const en: TermsCopy = {
  heading: 'Terms & Conditions | Company Rules | Disclaimer',
  services: 'Professional Driver • Chauffeur • Valet Parking • Bouncer • PSO & Security Services',
  companyHeading: 'Company details',
  contactLabel: 'Contact Number',
  whatsappLabel: 'WhatsApp',
  sections: [
    {
      id: 'introduction',
      title: '1. Company Introduction & Scope of Work',
      paragraphs: [
        'JAY SHRI SHYAM ELITE GROUP INDIA operates as a service provider and staff placement agency. The company helps clients obtain Drivers, Chauffeurs, Valet Parking Staff, Bouncers, PSOs and other Security Staff according to their requirements.',
        'The company’s main role is to provide staff and placement-related services. The employee’s duties, workplace and day-to-day responsibilities will be as defined by the relevant client and the employee’s assigned role.',
      ],
    },
    {
      id: 'liability',
      title: '2. Limitation of Liability',
      items: [
        'The company does not automatically accept responsibility for any employee’s personal conduct, private activities or activities outside their assigned scope of work.',
        'The company does not guarantee the safety of any vehicle, cash, jewellery, belongings or other property handed over to the employee by the client.',
        'In the event of theft, fraud, negligence or misconduct by an employee, responsibility will be determined according to the actual facts and the applicable law.',
        'The company does not give a 100% guarantee of any employee’s future conduct or work.',
        'Service may be delayed due to natural disasters, government restrictions, strikes or circumstances beyond the company’s reasonable control.',
        'The company’s liability will be in accordance with the services accepted in writing and the applicable legal obligations.',
      ],
    },
    {
      id: 'client',
      title: '3. Client Responsibilities',
      items: [
        'The client will inform the employee in advance of the complete duty hours, salary, leave and overtime details.',
        'The client will provide the employee with a safe and suitable working environment.',
        'The client will treat the employee with respect.',
        'Responsibility for any vehicle, keys, mobile phone, cash or other items given to the employee by the client will be determined according to the actual handover and the written terms.',
        'The client will not ask the employee to carry out any illegal activity.',
        'Timely payment of the employee’s salary will be the client’s responsibility.',
        'The company will not automatically be responsible for any dispute arising from incorrect information provided by the client.',
      ],
    },
    {
      id: 'staff',
      title: '4. Driver & Staff Rules',
      items: [
        'Employees must provide a valid identity card and the required documents.',
        'Drivers must hold a valid Driving Licence.',
        'Employees must follow traffic rules and all applicable laws.',
        'Working on duty under the influence of alcohol or drugs is strictly prohibited.',
        'Employees must keep the client’s personal information confidential.',
        'If a complaint of indiscipline or misconduct is received, the company may take appropriate action.',
      ],
    },
    {
      id: 'verification',
      title: '5. Police Verification & Document Verification',
      items: [
        'The company will make efforts to check the employee’s identity and details on the basis of the documents available.',
        'Document verification is not a guarantee of future conduct or of a complete criminal record.',
        'The client may arrange police verification and additional background checks as per their own requirements.',
        'Any person who submits false or forged documents will be personally responsible for them.',
      ],
    },
    {
      id: 'payment',
      title: '6. Service Charge & Payment Rules',
      items: [
        'The company’s Service Charge is payable separately.',
        'A specified Advance Payment must be made to confirm the booking.',
        'The employee’s monthly salary will be paid by the client directly to the employee, unless otherwise agreed in a written agreement.',
        'GST and other applicable taxes will be charged extra.',
        'In case of delayed payment, the company may suspend further services in accordance with the agreement and the applicable law.',
        'The company’s Service Charge and the employee’s Salary are separate payment items.',
      ],
    },
    {
      id: 'replacement',
      title: '7. Replacement Policy',
      items: [
        'Replacement will be provided only within the specified period and terms of the service purchased by the client.',
        'The replacement period will begin from the employee’s date of joining.',
        'The client must submit any complaint regarding the employee in writing and on time.',
        'Eligibility for replacement may be affected if the client fails to pay the salary, provides incorrect information or behaves inappropriately.',
        'Replacement does not mean Refund.',
        'Replacement will be arranged subject to staff availability and the company’s applicable policy.',
      ],
    },
    {
      id: 'refund',
      title: '8. Refund & Cancellation Policy',
      items: [
        'Once the service has started and the employee has joined, the Service Charge will generally not be refunded, except where a refund is required under a written agreement or the applicable law.',
        'On cancellation of a booking, any refund will be made according to the written terms of the relevant service.',
        'Refund of the Advance Payment will be made according to the applicable Cancellation Policy and the agreement made with the client.',
        'Any payment dispute will be settled on the basis of the available documents and payment records.',
      ],
    },
    {
      id: 'direct-hiring',
      title: '9. Direct Hiring & Company Bypass Policy',
      items: [
        'If an employee provided through the company is hired by bypassing the company’s placement process, the terms of the applicable written Placement Agreement will apply.',
        'The client will not provide false information or make improper arrangements to avoid the company’s service fee.',
        'Any additional Placement Charge or other penalty may be claimed only in accordance with terms that were agreed in writing and validly in advance.',
      ],
    },
    {
      id: 'valet',
      title: '10. Valet Parking & Event Services Disclaimer',
      items: [
        'The client will provide a suitable parking area and the necessary permissions at the event venue.',
        'A record of vehicle keys and vehicle handover should be maintained as per the service arrangement.',
        'In cases of damage, theft or accident involving a vehicle in the parking area, responsibility will be determined according to the actual circumstances, available evidence, the agreement and the applicable law.',
        'Without a written agreement, the company does not guarantee insurance cover for, or against damage to, any vehicle.',
        'The client should maintain suitable vehicle insurance and parking security arrangements as required.',
      ],
    },
    {
      id: 'accident',
      title: '11. Accident & Vehicle Insurance Disclaimer',
      subtitle: 'Rules regarding accidents and vehicle insurance',
      items: [
        'If any road accident occurs while a driver or employee provided by the company is driving a vehicle, responsibility for vehicle repairs, insurance claims and vehicle-related expenses will be determined according to the actual circumstances, the vehicle owner’s responsibilities and the terms of the insurance policy.',
        'It will be the vehicle owner’s responsibility to provide valid Insurance, Registration (RC), Pollution Under Control Certificate (PUC) and all other required documents for the vehicle.',
        'Damage to the vehicle in an accident, damage to third-party property, injury or any other claims will be settled according to the applicable law, the insurance policy and the actual circumstances.',
        'JAY SHRI SHYAM ELITE GROUP INDIA is not an insurance company for any vehicle, nor does the company automatically provide any financial guarantee for vehicle damage or accidents.',
        'The company does not automatically accept responsibility for paying any accident-related insurance claim, vehicle repair, medical expenses or compensation, unless such liability rests on the company under a written agreement or the applicable law.',
        'In the event of an accident, the vehicle owner must immediately inform their Insurance Company, the police and the relevant authorities, and complete the necessary legal process.',
        'The vehicle owner must ensure that the vehicle’s insurance is valid and that all legal permissions required to drive the vehicle are in place.',
        'The company does not guarantee complete protection from, or the absence of, any accident.',
      ],
      note: {
        label: 'Important declaration',
        text: 'In the event of an accident, responsibility will be determined according to the actual facts, the driver’s role, the vehicle owner’s responsibilities, the insurance terms and the applicable laws of India. Through this clause, the company does not claim to be released from its statutory liability.',
      },
    },
    {
      id: 'security',
      title: '12. Security Staff & PSO Services',
      items: [
        'Security Staff and PSO services will be subject to the applicable law and the required licences/permissions.',
        'No employee may use weapons or security powers beyond what the law permits.',
        'The scope of work, duties and authority of security personnel should be defined in advance.',
        'The company does not guarantee 100% security or complete protection against any untoward incident.',
      ],
    },
    {
      id: 'privacy',
      title: '13. Confidentiality & Privacy Policy',
      items: [
        'Personal documents and contact details of clients and employees will be handled with appropriate confidentiality.',
        'Personal information will be used for service, verification, communication and legal requirements.',
        'No person’s private information will be made public without a proper legal basis or the necessary consent.',
      ],
    },
    {
      id: 'legal',
      title: '14. Legal Disclaimer',
      paragraphs: [
        'The company operates as a service provider and placement agency. The company does not give a complete guarantee for every personal act of any employee.',
        'In any dispute, accident, loss, complaint or legal matter, decisions will be made according to the actual facts, responsibilities, available evidence, the written agreement and the applicable laws of India.',
        'Through this Disclaimer, the company does not claim exemption from liability for its own negligence, breach of contract or mandatory responsibilities prescribed by law.',
      ],
    },
    {
      id: 'acceptance',
      title: '15. Acceptance of Terms & Conditions',
      paragraphs: [
        'Before booking any service of JAY SHRI SHYAM ELITE GROUP INDIA, making a payment or arranging an employee’s joining, the client should read and understand these rules.',
        'By confirming the service, the client agrees to the applicable terms of the relevant service.',
      ],
    },
  ],
};

const hi: TermsCopy = {
  heading: 'नियम एवं शर्तें | कंपनी के नियम | अस्वीकरण',
  services: 'Professional Driver • Chauffeur • Valet Parking • Bouncer • PSO & Security Services',
  companyHeading: 'कंपनी विवरण',
  contactLabel: 'संपर्क नंबर',
  whatsappLabel: 'व्हाट्सऐप',
  sections: [
    {
      id: 'introduction',
      title: '1. कंपनी का परिचय एवं कार्यक्षेत्र (Company Introduction)',
      paragraphs: [
        'JAY SHRI SHYAM ELITE GROUP INDIA एक सर्विस प्रोवाइडर एवं स्टाफ प्लेसमेंट एजेंसी के रूप में कार्य करती है। कंपनी ग्राहकों की आवश्यकता के अनुसार Driver, Chauffeur, Valet Parking Staff, Bouncer, PSO एवं अन्य Security Staff उपलब्ध कराने में सहायता करती है।',
        'कंपनी का मुख्य कार्य स्टाफ उपलब्ध कराना एवं प्लेसमेंट संबंधी सेवाएँ प्रदान करना है। कर्मचारी की ड्यूटी, कार्यस्थल एवं दैनिक कार्यों की जिम्मेदारियाँ संबंधित ग्राहक और कर्मचारी की निर्धारित भूमिका के अनुसार होंगी।',
      ],
    },
    {
      id: 'liability',
      title: '2. कंपनी की जिम्मेदारी की सीमा (Limitation of Liability)',
      items: [
        'कंपनी किसी भी कर्मचारी के व्यक्तिगत व्यवहार, निजी कार्यों या निर्धारित कार्यक्षेत्र से बाहर की गतिविधियों की स्वतः जिम्मेदारी स्वीकार नहीं करती।',
        'ग्राहक द्वारा कर्मचारी को दिए गए वाहन, नकदी, आभूषण, सामान या अन्य संपत्ति की सुरक्षा की गारंटी कंपनी नहीं देती।',
        'कर्मचारी द्वारा चोरी, धोखाधड़ी, लापरवाही या अनुचित व्यवहार की स्थिति में वास्तविक तथ्यों एवं लागू कानून के अनुसार जिम्मेदारी तय होगी।',
        'कंपनी किसी कर्मचारी के भविष्य के व्यवहार या कार्य की 100% गारंटी नहीं देती।',
        'प्राकृतिक आपदा, सरकारी प्रतिबंध, हड़ताल या कंपनी के उचित नियंत्रण से बाहर की परिस्थितियों के कारण सेवा में देरी हो सकती है।',
        'कंपनी की जिम्मेदारी लिखित रूप में स्वीकार की गई सेवाओं एवं लागू कानूनी दायित्वों के अनुसार होगी।',
      ],
    },
    {
      id: 'client',
      title: '3. ग्राहक की जिम्मेदारियाँ (Client Responsibilities)',
      items: [
        'ग्राहक कर्मचारी को ड्यूटी का समय, सैलरी, छुट्टी एवं ओवरटाइम की पूरी जानकारी पहले देगा।',
        'ग्राहक कर्मचारी को सुरक्षित एवं उचित कार्य वातावरण उपलब्ध कराएगा।',
        'ग्राहक कर्मचारी के साथ सम्मानजनक व्यवहार करेगा।',
        'ग्राहक द्वारा कर्मचारी को दिए गए वाहन, चाबी, मोबाइल, नकदी एवं अन्य सामान की जिम्मेदारी वास्तविक सुपुर्दगी एवं लिखित शर्तों के अनुसार होगी।',
        'ग्राहक कर्मचारी से कोई गैरकानूनी कार्य नहीं करवाएगा।',
        'कर्मचारी की सैलरी का भुगतान समय पर करना ग्राहक की जिम्मेदारी होगी।',
        'ग्राहक द्वारा गलत जानकारी दिए जाने से उत्पन्न विवाद के लिए कंपनी स्वतः जिम्मेदार नहीं होगी।',
      ],
    },
    {
      id: 'staff',
      title: '4. ड्राइवर एवं स्टाफ संबंधी नियम (Staff Rules)',
      items: [
        'कर्मचारी को वैध पहचान पत्र एवं आवश्यक दस्तावेज देने होंगे।',
        'ड्राइवर के पास वैध Driving Licence होना अनिवार्य है।',
        'कर्मचारी को यातायात नियमों एवं लागू कानूनों का पालन करना होगा।',
        'शराब या नशीले पदार्थों का सेवन करके ड्यूटी करना सख्त मना है।',
        'कर्मचारी को ग्राहक की निजी जानकारी गोपनीय रखनी होगी।',
        'अनुशासनहीनता या अनुचित व्यवहार की शिकायत मिलने पर कंपनी उचित कार्रवाई कर सकती है।',
      ],
    },
    {
      id: 'verification',
      title: '5. Police Verification एवं Document Verification',
      items: [
        'कंपनी उपलब्ध दस्तावेजों के आधार पर कर्मचारी की पहचान एवं जानकारी की जाँच करने का प्रयास करेगी।',
        'दस्तावेजों की जाँच भविष्य के व्यवहार या पूर्ण आपराधिक रिकॉर्ड की गारंटी नहीं है।',
        'ग्राहक अपनी आवश्यकता के अनुसार पुलिस वेरिफिकेशन एवं अतिरिक्त बैकग्राउंड जाँच करवा सकता है।',
        'गलत या फर्जी दस्तावेज देने वाले व्यक्ति की जिम्मेदारी संबंधित व्यक्ति की होगी।',
      ],
    },
    {
      id: 'payment',
      title: '6. Service Charge एवं Payment Rules',
      items: [
        'कंपनी का Service Charge अलग से देय होगा।',
        'बुकिंग कन्फर्म करने के लिए निर्धारित Advance Payment देना होगा।',
        'कर्मचारी की मासिक सैलरी ग्राहक द्वारा सीधे कर्मचारी को दी जाएगी, जब तक लिखित समझौते में अन्यथा तय न हो।',
        'GST एवं अन्य लागू टैक्स अतिरिक्त होंगे।',
        'भुगतान में देरी होने पर कंपनी अनुबंध एवं लागू कानून के अनुसार आगे की सेवा रोक सकती है।',
        'कंपनी का Service Charge और कर्मचारी की Salary अलग-अलग भुगतान मद हैं।',
      ],
    },
    {
      id: 'replacement',
      title: '7. Replacement Policy',
      items: [
        'Replacement केवल ग्राहक द्वारा खरीदी गई सेवा की निर्धारित अवधि एवं शर्तों के अनुसार मिलेगा।',
        'Replacement की अवधि कर्मचारी की जॉइनिंग की तारीख से शुरू होगी।',
        'ग्राहक को कर्मचारी से संबंधित शिकायत समय पर लिखित रूप में देनी होगी।',
        'ग्राहक द्वारा सैलरी का भुगतान न करने, गलत जानकारी देने या अनुचित व्यवहार करने पर Replacement की पात्रता प्रभावित हो सकती है।',
        'Replacement का अर्थ Refund नहीं है।',
        'Replacement कर्मचारी की उपलब्धता एवं कंपनी की लागू नीति के अनुसार किया जाएगा।',
      ],
    },
    {
      id: 'refund',
      title: '8. Refund एवं Cancellation Policy',
      items: [
        'सेवा शुरू होने एवं कर्मचारी की जॉइनिंग के बाद Service Charge सामान्यतः वापस नहीं किया जाएगा, सिवाय उन परिस्थितियों के जहाँ लिखित समझौते या लागू कानून के अनुसार Refund आवश्यक हो।',
        'बुकिंग कैंसिल करने पर Refund संबंधित सेवा की लिखित शर्तों के अनुसार होगा।',
        'Advance Payment की वापसी लागू Cancellation Policy एवं ग्राहक के साथ हुए समझौते के अनुसार होगी।',
        'किसी भी भुगतान विवाद का निपटारा उपलब्ध दस्तावेजों एवं भुगतान रिकॉर्ड के आधार पर किया जाएगा।',
      ],
    },
    {
      id: 'direct-hiring',
      title: '9. Direct Hiring एवं Company Bypass Policy',
      items: [
        'कंपनी के माध्यम से उपलब्ध कराए गए कर्मचारी को कंपनी की प्लेसमेंट प्रक्रिया को बाईपास करके नियुक्त करने की स्थिति में लागू लिखित Placement Agreement की शर्तें लागू होंगी।',
        'ग्राहक कंपनी की सेवा फीस से बचने के लिए गलत जानकारी या अनुचित व्यवस्था नहीं करेगा।',
        'किसी भी अतिरिक्त Placement Charge या अन्य दंड का दावा केवल पहले से लिखित एवं वैध रूप से सहमत शर्तों के अनुसार किया जा सकेगा।',
      ],
    },
    {
      id: 'valet',
      title: '10. Valet Parking एवं Event Services Disclaimer',
      items: [
        'ग्राहक आयोजन स्थल पर उचित पार्किंग क्षेत्र एवं आवश्यक अनुमति उपलब्ध कराएगा।',
        'वाहन की चाबी एवं वाहन की सुपुर्दगी का रिकॉर्ड सेवा व्यवस्था के अनुसार रखा जाना चाहिए।',
        'पार्किंग में वाहन को हुई क्षति, चोरी या दुर्घटना के मामलों में वास्तविक परिस्थितियों, उपलब्ध सबूतों, अनुबंध एवं लागू कानून के अनुसार जिम्मेदारी तय होगी।',
        'कंपनी बिना लिखित समझौते के किसी वाहन की बीमा या नुकसान की गारंटी नहीं देती।',
        'ग्राहक को आवश्यकता के अनुसार उचित वाहन बीमा एवं पार्किंग सुरक्षा की व्यवस्था रखनी चाहिए।',
      ],
    },
    {
      id: 'accident',
      title: '11. Accident & Vehicle Insurance Disclaimer',
      subtitle: 'दुर्घटना एवं वाहन बीमा संबंधी नियम',
      items: [
        'कंपनी द्वारा उपलब्ध कराए गए ड्राइवर या कर्मचारी द्वारा वाहन चलाते समय किसी भी प्रकार की सड़क दुर्घटना होने पर वाहन की मरम्मत, बीमा क्लेम एवं वाहन संबंधी खर्चों की जिम्मेदारी वास्तविक परिस्थितियों, वाहन मालिक की जिम्मेदारियों एवं बीमा पॉलिसी की शर्तों के अनुसार निर्धारित होगी।',
        'वाहन का वैध Insurance, Registration (RC), Pollution Certificate (PUC) एवं अन्य आवश्यक दस्तावेज उपलब्ध करवाना वाहन मालिक की जिम्मेदारी होगी।',
        'दुर्घटना में वाहन को हुए नुकसान, तीसरे पक्ष की संपत्ति को नुकसान, चोट या अन्य दावों का निपटारा लागू कानून, बीमा पॉलिसी एवं वास्तविक परिस्थितियों के अनुसार होगा।',
        'JAY SHRI SHYAM ELITE GROUP INDIA किसी वाहन की बीमा कंपनी नहीं है और न ही कंपनी वाहन के नुकसान या दुर्घटना के लिए स्वतः आर्थिक गारंटी प्रदान करती है।',
        'कंपनी दुर्घटना से संबंधित किसी भी बीमा क्लेम, वाहन मरम्मत, मेडिकल खर्च या मुआवजे का भुगतान करने की स्वतः जिम्मेदारी स्वीकार नहीं करती, जब तक ऐसा दायित्व लिखित समझौते या लागू कानून के तहत कंपनी पर न हो।',
        'दुर्घटना होने पर वाहन मालिक को तुरंत अपनी Insurance Company, पुलिस एवं संबंधित अधिकारियों को सूचित करना होगा तथा आवश्यक कानूनी प्रक्रिया पूरी करनी होगी।',
        'वाहन मालिक को यह सुनिश्चित करना होगा कि वाहन का बीमा वैध हो और वाहन चलाने के लिए सभी आवश्यक कानूनी अनुमतियाँ उपलब्ध हों।',
        'कंपनी किसी भी दुर्घटना से पूर्ण सुरक्षा या दुर्घटना न होने की गारंटी नहीं देती।',
      ],
      note: {
        label: 'महत्वपूर्ण घोषणा',
        text: 'दुर्घटना की स्थिति में जिम्मेदारी वास्तविक तथ्यों, ड्राइवर की भूमिका, वाहन मालिक की जिम्मेदारियों, बीमा शर्तों एवं भारत के लागू कानूनों के अनुसार तय होगी। कंपनी इस क्लॉज के माध्यम से अपनी वैधानिक जिम्मेदारी से मुक्त होने का दावा नहीं करती।',
      },
    },
    {
      id: 'security',
      title: '12. Security Staff एवं PSO Services',
      items: [
        'Security Staff और PSO की सेवाएँ लागू कानून एवं आवश्यक लाइसेंस/अनुमतियों के अधीन होंगी।',
        'कोई कर्मचारी कानून से बाहर जाकर हथियार या सुरक्षा अधिकारों का उपयोग नहीं कर सकता।',
        'सुरक्षा कर्मचारियों के कार्य की सीमा, ड्यूटी एवं अधिकार पहले से तय होने चाहिए।',
        'कंपनी किसी भी प्रकार की 100% सुरक्षा या किसी अप्रिय घटना से पूर्ण सुरक्षा की गारंटी नहीं देती।',
      ],
    },
    {
      id: 'privacy',
      title: '13. Confidentiality एवं Privacy Policy',
      items: [
        'ग्राहक एवं कर्मचारी के निजी दस्तावेजों और संपर्क जानकारी को उचित गोपनीयता के साथ संभाला जाएगा।',
        'व्यक्तिगत जानकारी का उपयोग सेवा, सत्यापन, संपर्क एवं कानूनी आवश्यकताओं के लिए किया जाएगा।',
        'किसी भी व्यक्ति की निजी जानकारी बिना उचित कानूनी आधार या आवश्यक सहमति के सार्वजनिक नहीं की जाएगी।',
      ],
    },
    {
      id: 'legal',
      title: '14. Legal Disclaimer',
      paragraphs: [
        'कंपनी एक सेवा प्रदाता एवं प्लेसमेंट एजेंसी के रूप में कार्य करती है। कंपनी किसी कर्मचारी के प्रत्येक व्यक्तिगत कार्य की पूर्ण गारंटी नहीं देती।',
        'किसी विवाद, दुर्घटना, नुकसान, शिकायत या कानूनी मामले में वास्तविक तथ्यों, जिम्मेदारियों, उपलब्ध सबूतों, लिखित समझौते एवं भारत के लागू कानूनों के अनुसार निर्णय लिया जाएगा।',
        'कंपनी अपनी स्वयं की लापरवाही, अनुबंध के उल्लंघन या कानून द्वारा निर्धारित अनिवार्य जिम्मेदारियों से इस Disclaimer के माध्यम से छूट का दावा नहीं करती।',
      ],
    },
    {
      id: 'acceptance',
      title: '15. Acceptance of Terms & Conditions',
      paragraphs: [
        'JAY SHRI SHYAM ELITE GROUP INDIA की किसी भी सेवा को बुक करने, भुगतान करने या कर्मचारी की जॉइनिंग करवाने से पहले ग्राहक को इन नियमों को पढ़ना एवं समझना चाहिए।',
        'सेवा की पुष्टि करते समय ग्राहक संबंधित सेवा की लागू शर्तों से सहमति देता है।',
      ],
    },
  ],
};

export const terms: Record<TermsLang, TermsCopy> = { en, hi };
