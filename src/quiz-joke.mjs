const moments=[7,8,9,10,14,16,18];
export const quizJokes=[
  {title:'检测到人格。',body:'暂未发现其他异常。',reply:'知道了，我会继续拥有人格'},
  {title:'有一块零件拒绝归类。',body:'小 Q 已把它归入「拒绝归类」一栏。',reply:'分类很严谨'},
  {title:'几何学短暂离席。',body:'在它回来之前，圆可以先有一个角。',reply:'替圆谢谢你'}
];

export function planQuizJoke(after) {
  const available=moments.filter(at=>at>after);
  if (!available.length) return null;
  return {at:available[Math.floor(Math.random()*available.length)],variant:Math.floor(Math.random()*quizJokes.length),shown:false};
}

export function restoreQuizJoke(value) {
  if (!value||!moments.includes(value.at)||!Number.isInteger(value.variant)||!quizJokes[value.variant]) return null;
  return {at:value.at,variant:value.variant,shown:value.shown===true};
}
