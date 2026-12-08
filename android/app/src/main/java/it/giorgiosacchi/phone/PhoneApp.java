package it.giorgiosacchi.phone;
import android.app.Application;
import android.content.Context;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import org.json.JSONObject;
public class PhoneApp extends Application {
 public static volatile boolean visible=false;
 @Override public void onCreate(){super.onCreate();try{String s=getSharedPreferences("phone",0).getString("firebase","");if(!s.isEmpty())configure(this,s);}catch(Exception ignored){}}
 public static synchronized boolean configure(Context c,String raw){
  try{JSONObject j=new JSONObject(raw);String id=j.optString("androidAppId");if(!id.startsWith("1:")||!id.contains(":android:"))return false;
   if(FirebaseApp.getApps(c).isEmpty()){
    FirebaseOptions options=new FirebaseOptions.Builder().setApplicationId(id).setApiKey(j.getString("apiKey")).setProjectId(j.getString("projectId")).setGcmSenderId(j.getString("messagingSenderId")).build();
    FirebaseApp.initializeApp(c,options);
   }else if(!FirebaseApp.getInstance().getOptions().getApplicationId().equals(id))return false;
   c.getSharedPreferences("phone",0).edit().putString("firebase",raw).apply();return true;
  }catch(Exception e){return false;}
 }
}