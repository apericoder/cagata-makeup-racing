# CAGATA MAKEUP: Lipstick Rally

Arcade in italiano per browser, con Canvas 2D e audio sintetizzato. Il carattere Rally, le illustrazioni e le icone sono originali. Tutte le risorse sono locali.

## Avvio

Dalla cartella che contiene `index.html` esegui `python3 -m http.server 3000` e apri la porta 3000 su localhost nel browser. Puoi usare qualsiasi server statico. Per il service worker serve HTTPS oppure localhost.

## GitHub Pages

Pubblica i file della cartella nella radice di un branch. In **Settings → Pages** scegli **Deploy from a branch**, il branch e **/ (root)**. Non serve compilare nulla. I percorsi relativi funzionano anche sotto il nome del repository.

Apri una volta il gioco online e attendi la registrazione del service worker. Puoi installarlo dal menu del browser o con **Aggiungi alla schermata Home** su iOS. Il browser conserva i record e le preferenze per audio, telecamera e rivale. Quando cambi le risorse, aggiorna la versione della cache in `sw.js` e la lista dei file se necessario.

## Guida

- **Rally completo** conserva il trucco di tutte e quattro le prove. **Prova singola** parte con il volto pulito. In **1 vs 1** passatevi il dispositivo dopo ogni prova. Ogni pilota ha il proprio ritratto.
- Inizialmente corri con la telecamera dietro al kart e contro il **Rossetto Tarocco**. Puoi cambiare entrambi nelle opzioni prima della partenza. La prospettiva 2.5D segue la spline del volto. La minimappa mostra la posizione sul ritratto.
- Contro la CPU vince chi taglia prima il traguardo. Il distacco indica la differenza di tempo al passaggio nello stesso punto della pista. Nel rally contano le prove vinte, con pareggio sul 2 a 2. Il voto del trucco resta indipendente. In 1 vs 1 il confronto tra i due piloti umani si basa sul voto.
- Il kart accelera e segue l'andamento della pista. Correggi la traiettoria con le frecce o A/D. Usa Drift o spazio per rallentare, stringere le curve e difenderti quando compare un avviso. Rilascia Drift all’uscita di una curva stretta per uno scatto. Tenerlo sempre premuto riduce la copertura.
- Premi P o Esc per la pausa, M per l'audio. Nei menu usa le frecce e Invio.
- Raccogli il fiocco di neve per congelare gli imprevisti, il quadrato verde per cancellare il trucco lungo il passaggio, la stella per il turbo glitterato. Evita la crema e i nei. Centra la rampa gialla delle sopracciglia.
- Il voto assegna fino a 42 punti per la precisione, 46 per la copertura e 12 per il tempo. Si aggiunge il bonus del distintivo o si sottraggono 12 punti per l'Effetto Monociglio. Il totale rimane tra 0 e 100.
- Alla fine scegli **Scarica Polaroid** per salvare il PNG, doppio nel duello.
