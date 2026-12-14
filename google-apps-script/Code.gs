/*
 SRAR AL-ULUM - BACKEND PORTAL YURAN
 1. Cipta Google Sheet kosong.
 2. Extensions > Apps Script. Tampal kod ini.
 3. Jalankan setup() sekali dan beri kebenaran.
 4. Project Settings > Script Properties: tetapkan ADMIN_PASSWORD.
 5. Deploy > New deployment > Web app; Execute as Me; Who has access: Anyone.
 6. Salin URL /exec ke config.js di GitHub.
*/
const PROP=PropertiesService.getScriptProperties();
const CLASSES=['1A','1B','2A','2B','3A','3B','4A','4B','5A','5B','6A','6B'];
const HEADERS=['ID','Tarikh hantar','Nama murid','Kategori','Kelas','Nama penjaga','Item bayaran (JSON)','Jumlah','Nama pembayar','Tarikh bayaran','Status','Pautan resit'];
function setup(){
 const ss=SpreadsheetApp.getActiveSpreadsheet();
 if(!ss)throw new Error('Sila buka Apps Script daripada Google Sheet.');
 PROP.setProperty('SPREADSHEET_ID',ss.getId());
 CLASSES.forEach(n=>{let sh=ss.getSheetByName(n)||ss.insertSheet(n);if(sh.getLastRow()===0)sh.appendRow(HEADERS);sh.setFrozenRows(1)});
 let folderId=PROP.getProperty('RECEIPT_FOLDER_ID');
 if(!folderId){const folder=DriveApp.createFolder('SRAR Al-Ulum - Resit Yuran');PROP.setProperty('RECEIPT_FOLDER_ID',folder.getId())}
 if(!PROP.getProperty('ADMIN_PASSWORD'))PROP.setProperty('ADMIN_PASSWORD','TUKAR-KATA-LALUAN-INI');
 return 'Setup selesai. Tukar ADMIN_PASSWORD dalam Script Properties sebelum guna.';
}
function doPost(e){
 try{
  const p=JSON.parse(e.postData.contents||'{}');
  if(p.action!=='submit')return output({ok:false,message:'Aksi tidak sah'});
  if(!p.studentName||!p.className||!CLASSES.includes(p.className)||!p.receiptBase64)throw new Error('Maklumat tidak lengkap.');
  const raw=p.receiptBase64.split(',').pop();const bytes=Utilities.base64Decode(raw);
  if(bytes.length>950*1024)throw new Error('Fail resit terlalu besar.');
  const folder=DriveApp.getFolderById(PROP.getProperty('RECEIPT_FOLDER_ID'));
  const blob=Utilities.newBlob(bytes,'image/jpeg',Utilities.formatDate(new Date(),'Asia/Kuala_Lumpur','yyyyMMdd-HHmmss')+'-'+safe(p.studentName)+'.jpg');
  const file=folder.createFile(blob);file.setSharing(DriveApp.Access.PRIVATE,DriveApp.Permission.NONE);
  const id=Utilities.getUuid();
  const sh=sheetFor(p.className);
  sh.appendRow([id,new Date(),p.studentName,p.studentCategory||'',p.className,p.guardianName||'',JSON.stringify(p.items||[]),Number(p.total)||0,p.payerName||'',p.paymentDate||'','Menunggu',file.getUrl()]);
  return output({ok:true,id});
 }catch(err){return output({ok:false,message:String(err)})}
}
function doGet(e){
 const p=e.parameter||{},action=p.action,cb=p.callback;
 try{
  let result;
  if(action==='login')result={ok:valid(p.password)};
  else if(action==='list'){auth(p.password);result={ok:true,records:getRecords()}}
  else if(action==='status'){auth(p.password);result=setStatus(p.id,p.status)}
  else result={ok:true,service:'SRAR Al-Ulum Yuran API'};
  if(cb)return ContentService.createTextOutput(cb+'('+JSON.stringify(result)+');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return output(result);
 }catch(err){const r={ok:false,message:String(err)};if(cb)return ContentService.createTextOutput(cb+'('+JSON.stringify(r)+');').setMimeType(ContentService.MimeType.JAVASCRIPT);return output(r)}
}
function valid(p){return !!p&&p===PROP.getProperty('ADMIN_PASSWORD')&&p!=='TUKAR-KATA-LALUAN-INI'}
function auth(p){if(!valid(p))throw new Error('Log masuk tidak sah.')}
function sheetFor(c){const ss=SpreadsheetApp.openById(PROP.getProperty('SPREADSHEET_ID'));const sh=ss.getSheetByName(c);if(!sh)throw new Error('Tab kelas tiada: '+c);return sh}
function getRecords(){
 let out=[];CLASSES.forEach(c=>{const sh=sheetFor(c),v=sh.getDataRange().getValues();for(let i=1;i<v.length;i++){const r=v[i];out.push({id:String(r[0]),timestamp:r[1] instanceof Date?Utilities.formatDate(r[1],'Asia/Kuala_Lumpur','dd/MM/yyyy HH:mm'):String(r[1]),studentName:r[2],studentCategory:r[3],className:r[4],guardianName:r[5],items:r[6],total:r[7],payerName:r[8],paymentDate:r[9],status:r[10],receiptUrl:r[11]})}});out.sort((a,b)=>b.timestamp.localeCompare(a.timestamp));return out
}
function setStatus(id,status){
 if(!['Diluluskan','Ditolak','Menunggu'].includes(status))throw new Error('Status tidak sah.');
 for(const c of CLASSES){const sh=sheetFor(c),v=sh.getDataRange().getValues();for(let i=1;i<v.length;i++)if(String(v[i][0])===String(id)){sh.getRange(i+1,11).setValue(status);return {ok:true}}}
 throw new Error('Rekod tidak dijumpai.')
}
function safe(s){return String(s).replace(/[^\w-]/g,'_').slice(0,40)}
function output(obj){return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)}
