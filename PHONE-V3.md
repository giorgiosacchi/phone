# Phone 3.0
Chiamate audio e video con rubrica locale, WebRTC/PeerJS e notifiche Firebase opzionali.

- Web: https://giorgiosacchi.github.io/phone/
- APK sperimentale: https://github.com/giorgiosacchi/phone/releases/tag/phone-v3-test
- Il file index.html resta compatibile con i contatti salvati in Phone v2 nello stesso browser.
- Browser e APK hanno profili e rubriche separati; aggiungere nuovamente i contatti nell'APK.
- L'APK è una WebView dell'app ospitata su GitHub Pages; internet è necessario.

## Prima prova
1. Aprire Phone su due dispositivi, dare a ciascuno un nome e premere Attiva.
2. Condividere il link personale una sola volta e salvarlo reciprocamente.
3. Provare chiamata audio, poi video, accettazione, rifiuto, microfono, fotocamera e chiusura.
4. Provare anche reti diverse. PeerJS/STUN non è garanzia di connettività dietro NAT restrittivi; per produzione serve un TURN affidabile.
5. Le notifiche non sono attive finché il backend Firebase non è configurato.

## Attivazione notifiche (operazione del proprietario del progetto)
1. In https://console.firebase.google.com/ creare un progetto Firebase. Attivare Authentication > metodo Anonimo, aggiungere il dominio giorgiosacchi.github.io ai domini autorizzati, creare Firestore in una regione europea e abilitare Cloud Messaging.
2. Registrare un'app Web e un'app Android con package it.giorgiosacchi.phone. Generare le credenziali Web Push (chiave VAPID pubblica).
3. Modificare phone-config.js con i parametri pubblici della app Web, androidAppId della app Android e vapidKey. La chiave API deve consentire le chiamate delle app registrate. Non pubblicare mai un account di servizio, una chiave privata o una credenziale CLI.
4. Per distribuire Cloud Functions occorre il piano Blaze con un account di fatturazione; possono esservi costi. Impostare avvisi di budget prima della distribuzione. Da una copia della repo con Node.js 22: npm --prefix functions install; npx firebase-tools login; npx firebase-tools deploy --project ID_PROGETTO --only functions,firestore:rules. Le funzioni sono in europe-west1.
5. Aprire Phone, premere Notifiche chiamate e autorizzarle su entrambi i dispositivi. Le notifiche push vengono inviate solo ai contatti salvati reciprocamente, per limitare gli abusi.
6. Chiudere o mettere in background l'app del destinatario, chiamarlo dall'altro dispositivo e toccare la notifica per aprire Phone. Il chiamante attende fino a circa 90 secondi il collegamento iniziale. Il destinatario deve premere Rispondi.
7. Le notifiche non possono essere garantite quando Android è in arresto forzato, senza connessione, con notifiche disabilitate o con restrizioni aggressive della batteria. L'APK non dispone ancora di una schermata di chiamata nativa a schermo intero, né di un servizio VoIP foreground persistente per chiamate in corso a schermo spento.

## Privacy e limiti
Il servizio PeerJS è esterno a GitHub. I flussi audio/video sono trasmessi con WebRTC; i dati di segnalazione transitano attraverso i servizi di rete. Il backend opzionale salva identificativi, nome, elenco di contatti autorizzati e token push in Firestore con accesso solo dal server. Non è previsto il salvataggio delle registrazioni. L'identità dei contatti PeerJS non è verificata con un account personale: non è un sostituto di un servizio telefonico o di WhatsApp in termini di affidabilità o sicurezza. Per uso pubblico vanno aggiunti verifica delle identità, cancellazione dei dati, protezioni antiabuso e test di sicurezza.
L'APK di prova è firmato con chiave debug del runner; build successive potrebbero richiedere disinstallazione della precedente. La firma stabile di produzione richiede un keystore privato gestito dal proprietario, mai pubblicato nella repo.

## Build Android
Da GitHub Actions selezionare Build Phone APK > Run workflow. Il workflow produce Phone-v3.apk e prova a pubblicarlo come prerelease. Verificare sempre l'esito della compilazione prima di scaricarlo.
