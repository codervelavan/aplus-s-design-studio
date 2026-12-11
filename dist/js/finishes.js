const key = 'apluss.house.finishes';
export function readFinishes(){
  const defaults={sofa:'linen',stone:'ivory',timber:'walnut'};
  try {return {...defaults,...JSON.parse(sessionStorage.getItem(key)||'{}')};}
  catch {return defaults;}
}
export function saveFinishes(choice){
  try {sessionStorage.setItem(key,JSON.stringify(choice));} catch {}
}
