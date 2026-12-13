export const algorithmInputs = {
  'algorithms-01-task': [4,9,2,7],
  'algorithms-02-task': [9,1,5,2],
  'algorithms-03-task': [4,2,7,3],
  'algorithms-04-task': [5,1,8,2],
  'algorithms-09-task': [2,4,6,8,10],
};

export function algorithmTrace(id, input, target) {
  const values = [...input];
  const steps = [];
  const save = (caption, state = {}) => steps.push({values:[...values], caption, ...state});
  const swap = (a,b) => { [values[a],values[b]] = [values[b],values[a]]; };
  if (id === 'algorithms-01-task') {
    let max = values[0];
    save('Zacznij od pierwszej wartości. Zero dałoby zły wynik dla samych liczb ujemnych.', {highlight:[0],vars:{max}});
    for (let i=1;i<values.length;i++) {
      const bigger = values[i] > max;
      save(`Czy ${values[i]} > ${max}?`, {highlight:[i],vars:{i,max}});
      if (bigger) max = values[i];
      save(bigger ? 'Tak. Zapisz nowe maksimum.' : 'Nie. Zachowaj maksimum.', {highlight:[i],vars:{i,max}});
    }
    save('Po przejrzeniu wszystkich elementów zwróć maksimum.', {vars:{wynik:max}});
  } else if (id === 'algorithms-09-task') {
    let low=0, high=values.length-1;
    while (low<=high) {
      const mid=Math.floor((low+high)/2);
      const vars={low,mid,high,cel:target};
      save(`Pod indeksem ${mid} jest ${values[mid]}. Którą część zakresu możesz odrzucić?`,{highlight:[mid],range:[low,high],vars});
      if (values[mid]===target) {
        save('Znaleziono cel. Zwróć indeks elementu.', {highlight:[mid],range:[mid,mid],vars:{wynik:mid}});
        return {steps};
      }
      const right=values[mid]<target;
      if (right) low=mid+1; else high=mid-1;
      save(right ? `${values[mid]} < ${target}. Przesuń low na mid + 1.` : `${values[mid]} > ${target}. Przesuń high na mid − 1.`,{range:[low,high],vars:{low,high,cel:target}});
    }
    save('Zakres jest pusty. W tablicy nie ma celu.',{range:[low,high],vars:{wynik:-1}});
  } else {
    save('Indeksy są pod liczbami. Przed każdym krokiem przewidź, które wartości zmienią miejsce.');
    if (id==='algorithms-02-task') {
      for(let end=values.length-1;end>0;end--) {
        for(let i=0;i<end;i++) {
          const pair=[i,i+1];
          save(`Czy ${values[i]} > ${values[i+1]}?`,{compare:pair,sortedFrom:end+1,vars:{i,end}});
          if(values[i]>values[i+1]) {
            swap(...pair);
            save('Tak. Zamień sąsiadów.',{swap:pair,sortedFrom:end+1});
          } else save('Nie. Zachowaj kolejność.',{compare:pair,sortedFrom:end+1});
        }
        save(`Największa z pozostałych liczb jest na indeksie ${end}. Pomiń ją w następnym przejściu.`,{sortedFrom:end});
      }
    } else if(id==='algorithms-03-task') {
      for(let start=0;start<values.length-1;start++) {
        let minIndex=start;
        for(let i=start+1;i<values.length;i++) {
          const previous=minIndex;
          if(values[i]<values[minIndex]) minIndex=i;
          save(`Porównaj ${values[previous]} i ${values[i]}. Indeks najmniejszej dotąd liczby to ${minIndex}.`,{compare:[previous,i],highlight:[minIndex],sortedUntil:start-1,vars:{start,i,minIndex}});
        }
        swap(start,minIndex);
        save(start===minIndex?'Minimum jest już na miejscu.':'Przenieś minimum na początek pozostałego zakresu.',{swap:start===minIndex?undefined:[start,minIndex],sortedUntil:start});
      }
    } else if(id==='algorithms-04-task') {
      for(let i=1;i<values.length;i++) {
        const key=values[i];
        let j=i-1;
        save(`Zapamiętaj klucz ${key}. Które liczby po lewej są większe?`,{highlight:[i],sortedUntil:j,vars:{i,key}});
        while(j>=0 && values[j]>key) {
          values[j+1]=values[j];
          save(`Skopiuj ${values[j]} w prawo. Klucz nadal jest w zmiennej key.`,{highlight:[j+1],vars:{j,key}});
          j--;
        }
        values[j+1]=key;
        save(`Wstaw klucz na indeks ${j+1}.`,{highlight:[j+1],sortedUntil:i,vars:{key}});
      }
    }
    save('Gotowe. Każda liczba jest mniejsza lub równa następnej.',{sortedFrom:0});
  }
  return {steps};
}
