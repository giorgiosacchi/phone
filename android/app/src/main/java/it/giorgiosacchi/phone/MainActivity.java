package it.giorgiosacchi.phone;
import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.*;
import android.view.WindowManager;
import com.google.firebase.messaging.FirebaseMessaging;
import org.json.JSONObject;
import java.util.ArrayList;
import java.util.Arrays;
public class MainActivity extends Activity {
 static final String URL="https://giorgiosacchi.github.io/phone/";
 WebView web; PermissionRequest pending; String pendingConfig;
 boolean trusted(Uri u){return u!=null&&"https".equals(u.getScheme())&&"giorgiosacchi.github.io".equals(u.getHost())&&u.getPort()==-1&&u.getPath()!=null&&u.getPath().startsWith("/phone/");}
 @Override public void onCreate(Bundle b){super.onCreate(b);getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);web=new WebView(this);setContentView(web);
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setMediaPlaybackRequiresUserGesture(false);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  web.addJavascriptInterface(new Bridge(),"PhoneAndroid");
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){if(!r.isForMainFrame())return true;Uri u=r.getUrl();if(trusted(u))return false;if("https".equals(u.getScheme()))try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception ignored){}return true;}
  });
  web.setWebChromeClient(new WebChromeClient(){
   @Override public void onPermissionRequest(PermissionRequest r){runOnUiThread(()->{
    if(!"https".equals(r.getOrigin().getScheme())||!"giorgiosacchi.github.io".equals(r.getOrigin().getHost())||!trusted(Uri.parse(web.getUrl()==null?"":web.getUrl()))){r.deny();return;}
    if(pending!=null){r.deny();return;}
    ArrayList<String> needed=new ArrayList<>();for(String x:r.getResources()){
     String p=x.equals(PermissionRequest.RESOURCE_AUDIO_CAPTURE)?Manifest.permission.RECORD_AUDIO:x.equals(PermissionRequest.RESOURCE_VIDEO_CAPTURE)?Manifest.permission.CAMERA:null;
     if(p==null){r.deny();return;}if(checkSelfPermission(p)!=PackageManager.PERMISSION_GRANTED&&!needed.contains(p))needed.add(p);
    }
    if(needed.isEmpty())r.grant(r.getResources());else{pending=r;requestPermissions(needed.toArray(new String[0]),21);}
   });}
   @Override public void onPermissionRequestCanceled(PermissionRequest r){if(pending==r)pending=null;}
  });
  if(b==null||web.restoreState(b)==null)web.loadUrl(URL);
 }
 @Override protected void onSaveInstanceState(Bundle b){web.saveState(b);super.onSaveInstanceState(b);}
 @Override protected void onResume(){super.onResume();PhoneApp.visible=true;if(web!=null)web.onResume();((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).cancelAll();}
 @Override protected void onPause(){PhoneApp.visible=false;super.onPause();}
 @Override protected void onNewIntent(Intent i){super.onNewIntent(i);setIntent(i);}
 @Override protected void onDestroy(){if(pending!=null){pending.deny();pending=null;}if(web!=null){web.removeJavascriptInterface("PhoneAndroid");web.destroy();}super.onDestroy();}
 class Bridge{
  @JavascriptInterface public void requestPush(String config,boolean ask){runOnUiThread(()->{if(!trusted(Uri.parse(web.getUrl()==null?"":web.getUrl())))return;
   if(Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){if(ask){pendingConfig=config;requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},22);}else sendToken("");return;}
   fetchToken(config);
  });}
 }
 void fetchToken(String config){if(!PhoneApp.configure(this,config)){sendToken("");return;}CallMessagingService.channel(this);FirebaseMessaging.getInstance().getToken().addOnCompleteListener(t->sendToken(t.isSuccessful()&&t.getResult()!=null?t.getResult():""));}
 void sendToken(String token){if(web!=null&&trusted(Uri.parse(web.getUrl()==null?"":web.getUrl())))web.evaluateJavascript("window.phoneNativeToken&&window.phoneNativeToken("+JSONObject.quote(token)+")",null);}
 @Override public void onRequestPermissionsResult(int code,String[] p,int[] grants){super.onRequestPermissionsResult(code,p,grants);
  boolean ok=grants.length>0;for(int g:grants)ok&=g==PackageManager.PERMISSION_GRANTED;
  if(code==21&&pending!=null){PermissionRequest r=pending;pending=null;if(ok)r.grant(r.getResources());else r.deny();}
  if(code==22){String cfg=pendingConfig;pendingConfig=null;if(ok&&cfg!=null)fetchToken(cfg);else sendToken("");}
 }
}