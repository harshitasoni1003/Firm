const TEXT = {
en:{title:'Company Finder',sub:'Type it or say it. Spelling mistakes are fine.',label:'Name, old name or company number',ph:'Try “chandika textil”',state:'State',all:'All states',any:'All',clear:'Clear search',more:'Show more',lucky:'🎲 Surprise me',
  count:n=>`🎯 ${n} ${n===1?'company':'companies'}`,old:'Formerly',num:'Company number',inc:'Incorporated',cap:'Paid-up capital',crore:'crore',lakh:'lakh',
  shared:n=>`👯 ${n} companies share this name. Check the number and state.`,why:{'Matched old name':'Matched old name','Close spelling':'Close spelling','Exact number':'Exact number','Part of number':'Part of number','Close number, check the digits':'Close number, check the digits'},
  none:'No company matches your search',hidden:n=>`${n} matches are hidden by your filters.`,remove:'Remove filters',did:'Did you mean:',tips:'Try one distinctive word, an old name, or the last 6 digits of the number.',
  mic:'Speak',stop:'Stop listening',listen:'🎙️ Listening… say “active companies in Delhi”',heard:'You said:',said:n=>n?`I found ${n} ${n===1?'company':'companies'}.`:'No company found. Try another name.',
  nomic:'Voice search is not supported in this browser. Use Chrome or Edge.',denied:'Microphone is blocked. Allow it in your browser settings.',miss:'I could not hear you. Check your internet and try again.',
  status:{Active:'Active','Strike Off':'Strike Off',Amalgamated:'Amalgamated','Under Liquidation':'Under Liquidation'}},
hi:{title:'कंपनी खोजक',sub:'लिखें या बोलें। वर्तनी की गलती चलेगी।',label:'नाम, पुराना नाम या कंपनी नंबर',ph:'जैसे “chandika textil”',state:'राज्य',all:'सभी राज्य',any:'सभी',clear:'खोज साफ़ करें',more:'और दिखाएँ',lucky:'🎲 कोई भी दिखाओ',
  count:n=>`🎯 ${n} कंपनियाँ`,old:'पुराना नाम',num:'कंपनी नंबर',inc:'स्थापना तिथि',cap:'चुकता पूंजी',crore:'करोड़',lakh:'लाख',
  shared:n=>`👯 इस नाम की ${n} कंपनियाँ हैं। नंबर और राज्य जाँचें।`,why:{'Matched old name':'पुराने नाम से मिला','Close spelling':'मिलती-जुलती वर्तनी','Exact number':'सही नंबर','Part of number':'नंबर का हिस्सा','Close number, check the digits':'मिलता-जुलता नंबर, अंक जाँचें'},
  none:'आपकी खोज से कोई कंपनी नहीं मिली',hidden:n=>`${n} नतीजे आपके फ़िल्टर के कारण छिपे हैं।`,remove:'फ़िल्टर हटाएँ',did:'क्या आपका मतलब था:',tips:'नाम का कोई एक खास शब्द, पुराना नाम, या नंबर के आखिरी 6 अंक लिखें।',
  mic:'बोलें',stop:'सुनना बंद करें',listen:'🎙️ सुन रहा हूँ… कहें “दिल्ली की सक्रिय कंपनियाँ”',heard:'आपने कहा:',said:n=>n?`${n} कंपनियाँ मिलीं।`:'कोई कंपनी नहीं मिली। दूसरा नाम बोलें।',
  nomic:'इस ब्राउज़र में आवाज़ से खोज उपलब्ध नहीं है। Chrome या Edge इस्तेमाल करें।',denied:'माइक्रोफ़ोन बंद है। ब्राउज़र सेटिंग में अनुमति दें।',miss:'आवाज़ सुनाई नहीं दी। इंटरनेट जाँचकर फिर कोशिश करें।',
  status:{Active:'सक्रिय','Strike Off':'बंद (स्ट्राइक ऑफ)',Amalgamated:'विलय हो चुकी','Under Liquidation':'परिसमापन में'}}
};
