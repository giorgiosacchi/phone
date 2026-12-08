package it.giorgiosacchi.phone;
import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;
public class CallMessagingService extends FirebaseMessagingService {
 static final String CHANNEL="phone_calls";
 static void channel(Context c){if(Build.VERSION.SDK_INT>=26){NotificationChannel ch=new NotificationChannel(CHANNEL,"Chiamate in arrivo",NotificationManager.IMPORTANCE_HIGH);ch.enableVibration(true);ch.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE),new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).build());c.getSystemService(NotificationManager.class).createNotificationChannel(ch);}}
 @Override public void onMessageReceived(RemoteMessage m){
  Map<String,String>d=m.getData();if(!"phone-call".equals(d.get("type"))||PhoneApp.visible)return;long expires;try{expires=Long.parseLong(d.get("expires"));}catch(Exception e){return;}if(expires<=System.currentTimeMillis())return;
  if(Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)return;
  channel(this);Intent i=new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP);
  PendingIntent pi=PendingIntent.getActivity(this,0,i,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(this,CHANNEL):new Notification.Builder(this);
  b.setSmallIcon(android.R.drawable.sym_call_incoming).setContentTitle("1".equals(d.get("video"))?"Videochiamata in arrivo":"Chiamata in arrivo").setContentText((d.get("name")==null?"Contatto":d.get("name"))+" · Tocca per rispondere").setCategory(Notification.CATEGORY_CALL).setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(pi).setAutoCancel(true).setPriority(Notification.PRIORITY_HIGH);
  if(Build.VERSION.SDK_INT>=26)b.setTimeoutAfter(expires-System.currentTimeMillis());
  else b.setDefaults(Notification.DEFAULT_ALL);
  getSystemService(NotificationManager.class).notify(100,b.build());
 }
}