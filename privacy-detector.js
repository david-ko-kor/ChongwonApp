/* Local teaching heuristics only; no storage or network calls. */
(function(scope){
'use strict';
function detect(text, options={}){
 const found=[];
 const rules=[
 ['전화번호',/(?:^|[^\d])(?:01[016789][ -]?\d{3,4}[ -]?\d{4}|0[2-6][1-5]?[ -]\d{3,4}[ -]\d{4})(?!\d)/],
 ['이메일',/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i],
 ['주민등록번호',/(?:^|[^\d])\d{6}[ -]?[1-4]\d{6}(?!\d)/],
 ['주소',/(?:주소\s*(?:는|은|:|：)?\s*[^\n]{3,}|[가-힣]{2,}(?:로|길)\s*\d+(?:번길)?|(?:서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주)[가-힣\s]{0,20}(?:동|읍|면)\s*\d+)/],
 ['비밀번호',/(?:비밀번호|암호|password)\s*(?:는|은|:|：|=)?\s*[A-Za-z0-9!@#$%^&*]{4,}/i],
 ['계좌번호',/계좌(?:번호)?\s*(?:는|은|:|：|=)?\s*[\d -]{8,}/]
 ];
 rules.forEach(([label,pattern])=>{if(pattern.test(text))found.push(label);});
 // Nicknames are not inferred from the spelling of a person's name.
 const withoutNicknames=text.replace(/(?:별명|닉네임)\s*(?:은|는|:|：|=)?\s*[^\s,.!?，。]{1,30}/g,'');
 const real=/(?:실명|본명|성명)\s*(?:은|는|:|：|=)?\s*([가-힣A-Za-z]{2,})/.exec(withoutNicknames);
 const labelled=/(?:이름)\s*(?:은|는|:|：|=)?\s*([가-힣A-Za-z]{2,})/.exec(withoutNicknames);
 const negated=v=>/^(?:무엇|뭐|알려|쓰지|적지|넣지|지워|지우|빼|대신|없이)/.test(v);
 if(real&&!negated(real[1]))found.unshift('실명');
 else if(labelled&&!negated(labelled[1])&&options.nameKind!=='nickname')found.unshift('이름 확인');
 else if(options.nameKind==='real'&&text.trim()&&!/(?:별명|닉네임)/.test(text))found.unshift('실명');

 return found;
}
if(typeof module!=='undefined'&&module.exports)module.exports={detect};else scope.securityPrivacy={detect};
})(typeof window!=='undefined'?window:globalThis);
