const mysql=require('mysql2/promise'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{spawn}=require('child_process');
const hosted = process.env.CSDL_MODE === 'hosted' || Boolean(process.env.SERVER_PORT);
const dir = hosted ? null : path.join(process.env.LOCALAPPDATA, 'CSDLStudy');
const cred = dir && path.join(dir, 'local.key');
const rand = () => crypto.randomBytes(16).toString('hex');
const mysqlPort = Number(process.env.MYSQL_PORT || 3306);
const tlsCA = process.env.MYSQL_CA_PEM?.replace(/\\n/g, '\n');
const opts = {
 dateStrings: true,
 decimalNumbers: true,
 connectTimeout: 2500,
 ...(hosted ? {
  host: process.env.MYSQL_HOST,
  port: mysqlPort,
  ssl: { ca: tlsCA, rejectUnauthorized: true, verifyIdentity: true }
 } : {
  host: '127.0.0.1',
  port: 34317,
  authPlugins: {
   caching_sha2_password: require('mysql2').authPlugins.caching_sha2_password({
    serverPublicKey: fs.readFileSync(path.join(dir, 'db', 'public_key.pem'))
   })
  }
 })
};
const localAdmin = { ...opts, user: 'root' };
let starting;
async function boot(){
 const exe=path.join(dir,'mysql-8.4.13.1-winx64','bin','mysqld.exe');
 if(!fs.existsSync(exe))throw Error('Thiếu máy chủ MySQL cục bộ');
 let admin;
 const first=!fs.existsSync(cred);
 const password=first?fs.readFileSync(path.join(dir,'install.err'),'utf8').match(/root@localhost: ([^\r\n]+)/)[1]:fs.readFileSync(cred,'utf8');
 for(let i=0;i<50;i++){
 try{admin=await mysql.createConnection({...localAdmin,password,flags:['CAN_HANDLE_EXPIRED_PASSWORDS']});break}
 catch(e){
 if(e.code!=='ECONNREFUSED')throw e;
 if(!i)spawn(exe,['--no-defaults','--datadir='+path.join(dir,'db'),'--bind-address=127.0.0.1','--port=34317','--mysqlx=OFF','--secure-file-priv=NULL','--local-infile=0','--max-execution-time=3000','--log-error='+path.join(dir,'run.err')],{stdio:'ignore',windowsHide:true,detached:true}).unref();
 await new Promise(r=>setTimeout(r,300))
 }}
 if(!admin)throw Error('MySQL chưa khởi động');
 if(first){
 const secret=rand()+'X9!';
 await admin.query("ALTER USER CURRENT_USER() IDENTIFIED BY ?",[secret]);
 fs.writeFileSync(cred,secret,{flag:'wx'});
 }
 await admin.end()
}
async function connectAdmin() {
 if (hosted) {
  return mysql.createConnection({
   ...opts, user: process.env.MYSQL_USER, password: process.env.MYSQL_PASSWORD, flags: ['-LOCAL_FILES']
  });
 }
 const ensureRunning = () => starting ??= boot().catch(error => { starting = null; throw error; });
 const booting = ensureRunning();
 await booting;
 const connect = () => mysql.createConnection({
  ...localAdmin, password: fs.readFileSync(cred, 'utf8'), flags: ['-LOCAL_FILES']
 });
 try {
  return await connect();
 } catch (error) {
  if (error.code !== 'ECONNREFUSED') throw error;
  if (starting === booting) starting = null;
  await ensureRunning();
  return connect();
 }
}

function readHostedRows(db, sql) {
 return new Promise((resolve, reject) => {
  let columns = [], values = [], bytes = 0, count = 0;
  const query = db.connection.query({ sql, rowsAsArray: true });
  query.on('fields', fields => {
   if (!fields) return;
   columns = fields.map(field => field.name);
   values = [];
  });
  query.on('result', row => {
   if (!Array.isArray(row)) return;
   bytes += row.reduce((size, value) => size + Buffer.byteLength(String(value ?? '')), 0);
   if (++count > 3000 || bytes > 2_000_000) {
    const error = new Error('Kết quả vượt quá 3.000 dòng hoặc 2 MB.');
    error.userMessage = true;
    reject(error);
    db.destroy();
    return;
   }
   values.push(row);
  });
  query.on('error', reject);
  query.on('end', () => resolve({ columns, values }));
 });
}

async function run(p){
 const root = await connectAdmin();
 const name = 'lab' + rand().slice(0, 18);
 const pass = rand() + 'a!9Z';
 const user = "'" + name + "'@'" + (hosted ? '%' : 'localhost') + "'";
 let db, timeout, createdDatabase = false, createdUser = false;
 try{
 await root.query('CREATE DATABASE '+name);
 createdDatabase = true;
 await root.query('CREATE USER '+user+' IDENTIFIED BY ?' + (hosted ? ' REQUIRE SSL WITH MAX_USER_CONNECTIONS 1' : ''), [pass]);
 createdUser = true;
 await root.query('GRANT SELECT,INSERT,UPDATE,DELETE,CREATE,ALTER,INDEX,REFERENCES,DROP'+(p.procedure?',CREATE ROUTINE,EXECUTE':'')+' ON '+name+'.* TO '+user);
 db=await mysql.createConnection({...opts,user:name,password:pass,database:name,multipleStatements:true,flags:['-LOCAL_FILES']});
 timeout=setTimeout(()=>root.query('KILL CONNECTION '+Number(db.threadId)).catch(()=>{}),5500);
 await db.query('SET SESSION max_execution_time=3000');
 if(p.seed)await (hosted ? readHostedRows(db,p.seed) : db.query(p.seed));
 for(const [table,[cols,...rows]] of Object.entries(p.tables||{})){
 const id=mysql.escapeId;
 const defs=cols.map((c,i)=>id(c)+' '+(rows.every(r=>/^(null|-?\d+(\.\d+)?)$/i.test(r[i]))?'DECIMAL(30,8)':'VARCHAR(255)'));
 await db.query('CREATE TABLE '+id(table)+' ('+defs.join(',')+')');
 if(rows.length)await db.query('INSERT INTO '+id(table)+' VALUES ?',[rows.map(r=>r.map(v=>/^null$/i.test(v)?null:v))]);
 }
 const get=async sql=>{
 if(hosted)return readHostedRows(db,sql);
 let [values,fields]=await db.query({sql,rowsAsArray:true});
 if(Array.isArray(fields)&&fields.some(f=>Array.isArray(f))){let i=fields.findLastIndex(Array.isArray);fields=fields[i];values=values[i]}
 if(!fields?.[0]?.name)return {columns:[],values:[]};
 if(values.length>3000)throw Error('Kết quả quá 3.000 dòng');
 return {columns:fields.map(f=>f.name),values};
 };
 const result=await get(p.sql);
 if(p.procedure){
 const rows=[];
 for(const id of [1,2,9]){
 const r=await get('CALL GetEmployeeById('+id+')');
 for(const v of r.values)rows.push([id,...v])
 }
 return {columns:['Đầu vào','id','name'],values:rows}
 }
 if(p.ddl){
 const t=mysql.escape(p.ddl);
 const r=await get('SELECT COLUMN_NAME,COLUMN_TYPE,IS_NULLABLE,COLUMN_DEFAULT,EXTRA,GENERATION_EXPRESSION FROM information_schema.columns WHERE table_schema=database() AND table_name='+t+' ORDER BY ordinal_position');
 if(!r.values.length)throw Error('Thiếu bảng '+p.ddl);
 const constraints=await get("SELECT c.CONSTRAINT_TYPE,GROUP_CONCAT(k.COLUMN_NAME ORDER BY k.ORDINAL_POSITION),k.REFERENCED_TABLE_NAME,GROUP_CONCAT(k.REFERENCED_COLUMN_NAME ORDER BY k.ORDINAL_POSITION),r.DELETE_RULE,r.UPDATE_RULE FROM information_schema.table_constraints c JOIN information_schema.key_column_usage k USING(CONSTRAINT_SCHEMA,CONSTRAINT_NAME,TABLE_NAME) LEFT JOIN information_schema.referential_constraints r USING(CONSTRAINT_SCHEMA,CONSTRAINT_NAME,TABLE_NAME) WHERE c.table_schema=database() AND c.table_name="+t+" GROUP BY c.CONSTRAINT_TYPE,c.CONSTRAINT_NAME,k.REFERENCED_TABLE_NAME,r.DELETE_RULE,r.UPDATE_RULE ORDER BY 1,2");
 const checks=await get("SELECT 'CHECK',cc.CHECK_CLAUSE,tc.ENFORCED FROM information_schema.table_constraints tc JOIN information_schema.check_constraints cc USING(CONSTRAINT_SCHEMA,CONSTRAINT_NAME) WHERE tc.table_schema=database() AND tc.constraint_type='CHECK' AND tc.table_name="+t+" ORDER BY cc.CHECK_CLAUSE");
 const fields=r.values.map(([k,type,nullable,def,extra,expr])=>[k,[type,nullable==='NO'?'NOT NULL':'NULL',def===null?'':'DEFAULT '+def,extra,expr].filter(Boolean).join(' ')]);
 const rules=constraints.values.map(([kind,cols,ref,keys,del,upd])=>[kind,ref?cols+' → '+ref+'('+keys+') · DELETE '+del+' · UPDATE '+upd:cols]);
 return {columns:['Thuộc tính','Định nghĩa'],values:[...fields,...rules,...checks.values.map(([k,expr,on])=>[k,expr+(on==='NO'?' NOT ENFORCED':'')])]};
 }
 if(p.target)return await getTarget();
 async function getTarget(){return get('SELECT * FROM '+mysql.escapeId(p.target))}
 return result;
 }finally{
 clearTimeout(timeout);
 db?.destroy();
 try {
  if (createdDatabase) await root.query('DROP DATABASE IF EXISTS ' + name);
 } finally {
  try {
   if (createdUser) await root.query('DROP USER IF EXISTS ' + user);
  } finally {
   await root.end();
  }
 }
 }
}
module.exports=run;
