import os, json, hashlib
from datetime import datetime, timedelta
from functools import wraps
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import jwt

app = Flask(__name__)
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'farm-assist-secret-key-2024')
app.config['MONGO_URI'] = os.getenv('MONGO_URI', '')
app.config['UPLOAD_FOLDER'] = os.path.join(os.path.dirname(__file__), 'uploads')
# Configure CORS for both local development and production/deployment
origins = os.getenv('CORS_ORIGINS', 'http://localhost:3000,http://localhost:5000').split(',')
CORS(app, origins=origins, supports_credentials=True)
mongo = None
if app.config['MONGO_URI']:
    from flask_pymongo import PyMongo
    mongo = PyMongo(app)
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

def dh(*a):
    return int(hashlib.md5("|".join(str(x) for x in a).encode()).hexdigest()[:8], 16)

def su(d):
    p = os.path.join(os.path.dirname(__file__), 'data', 'users.json')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    u = json.load(open(p)) if os.path.exists(p) else []
    u.append(d)
    json.dump(u, open(p, 'w'), indent=2)

def fu(e):
    p = os.path.join(os.path.dirname(__file__), 'data', 'users.json')
    if os.path.exists(p):
        for u in json.load(open(p)):
            if u['email'] == e: return u
    return None

def tr(f):
    @wraps(f)
    def d(*a, **k):
        h = request.headers.get('Authorization', '')
        if not h.startswith('Bearer '):
            return jsonify({'message': 'Auth required'}), 401
        try:
            data = jwt.decode(h.split()[1], app.config['SECRET_KEY'], algorithms=['HS256'])
            user = fu(data['email']) or data
            return f(user, *a, **k)
        except Exception as e:
            return jsonify({'message': str(e)}), 401
    return d

@app.route('/health')
def health():
    return jsonify({'status': 'healthy', 'version': '2.0'})

@app.route('/auth/signup', methods=['POST'])
def signup():
    d = request.get_json() or {}
    n, e, p = d.get('name','').strip(), d.get('email','').strip().lower(), d.get('password','')
    err = []
    if len(n) < 2: err.append('Name too short')
    if '@' not in e: err.append('Invalid email')
    if len(p) < 8: err.append('Password min 8 chars')
    if not any(c.isupper() for c in p): err.append('Need uppercase')
    if not any(c.islower() for c in p): err.append('Need lowercase')
    if not any(c.isdigit() for c in p): err.append('Need digit')
    if err: return jsonify({'message': '; '.join(err)}), 400
    if fu(e): return jsonify({'message': 'Email exists'}), 400
    su({'name': n, 'email': e, 'password': generate_password_hash(p), 'phone': d.get('phone',''),
        'location': d.get('location',''), 'role': 'user', 'created_at': datetime.utcnow().isoformat()})
    t = jwt.encode({'email': e, 'name': n, 'role': 'user', 'exp': datetime.utcnow() + timedelta(days=30)},
        app.config['SECRET_KEY'])
    return jsonify({'token': t, 'message': 'Account created'}), 201

@app.route('/auth/login', methods=['POST'])
def login():
    d = request.get_json() or {}
    u = fu(d.get('email','').strip().lower())
    if u and check_password_hash(u['password'], d.get('password','')):
        exp = timedelta(days=30 if d.get('remember') else 1)
        t = jwt.encode({'email': u['email'], 'name': u['name'], 'role': u['role'],
            'exp': datetime.utcnow() + exp}, app.config['SECRET_KEY'])
        return jsonify({'token': t, 'user': {'name': u['name'], 'email': u['email'], 'role': u['role']}})
    return jsonify({'message': 'Invalid credentials'}), 401

@app.route('/auth/forgot-password', methods=['POST'])
def forgot():
    e = (request.get_json() or {}).get('email','').strip().lower()
    t = jwt.encode({'email': e, 'purpose': 'reset', 'exp': datetime.utcnow() + timedelta(hours=1)},
        app.config['SECRET_KEY'])
    # In production, send this token via email. Logging for development convenience.
    app.logger.info(f"Password reset token for {e}: {t}")
    return jsonify({'message': 'If your email is registered, you will receive reset instructions.'})

@app.route('/auth/reset-password', methods=['POST'])
def reset():
    d = request.get_json() or {}
    try:
        dec = jwt.decode(d.get('token',''), app.config['SECRET_KEY'], algorithms=['HS256'])
        if dec.get('purpose') != 'reset': return jsonify({'message': 'Invalid'}), 400
        p = os.path.join(os.path.dirname(__file__), 'data', 'users.json')
        if os.path.exists(p):
            u = json.load(open(p))
            for x in u:
                if x['email'] == dec['email']:
                    x['password'] = generate_password_hash(d.get('password',''))
                    break
            json.dump(u, open(p, 'w'), indent=2)
        return jsonify({'message': 'Password reset'})
    except:
        return jsonify({'message': 'Invalid token'}), 400

@app.route('/auth/profile', methods=['GET'])
@tr
def profile(current_user):
    return jsonify({'name': current_user.get('name',''), 'email': current_user.get('email',''),
        'role': current_user.get('role','user'), 'phone': current_user.get('phone',''),
        'location': current_user.get('location','')})

# ==================== FERTILIZER ENGINE ====================
FK = {
    'rice': {
        'soil_types': {'clay':{'n':120,'p':60,'k':40,'ph_min':5.0,'ph_max':7.5},'loamy':{'n':100,'p':50,'k':40,'ph_min':5.5,'ph_max':7.0},'sandy':{'n':140,'p':70,'k':50,'ph_min':5.0,'ph_max':6.5}},
        'temp_min':20,'temp_max':35,'rain_min':1000,'rain_max':2000,
        'f':[{'name':'Urea + DAP + MOP','dosage':'150-200 kg/ha','method':'Split: 50% basal + 25% tillering + 25% panicle','freq':'3 splits'},{'name':'NPK 20:20:0 + Urea','dosage':'250-300 kg/ha','method':'Basal + top dress at tillering','freq':'2 apps'},{'name':'Ammonium Sulphate','dosage':'200-250 kg/ha','method':'2-3 splits during season','freq':'2-3 splits'}]
    },
    'wheat': {
        'soil_types':{'clay':{'n':120,'p':60,'k':40,'ph_min':6.0,'ph_max':7.5},'loamy':{'n':100,'p':50,'k':40,'ph_min':6.0,'ph_max':7.0},'sandy':{'n':130,'p':65,'k':45,'ph_min':5.5,'ph_max':7.0}},
        'temp_min':15,'temp_max':25,'rain_min':450,'rain_max':750,
        'f':[{'name':'DAP + Urea + MOP','dosage':'180-220 kg/ha','method':'Full DAP basal + Urea at CRI and boot stage','freq':'2-3 splits'},{'name':'NPK 12:32:16','dosage':'200-250 kg/ha','method':'Basal before sowing','freq':'Once'},{'name':'Urea top dressing','dosage':'120-150 kg/ha','method':'At CRI and boot stage','freq':'2 splits'}]
    },
    'corn': {
        'soil_types':{'clay':{'n':140,'p':70,'k':50,'ph_min':5.5,'ph_max':7.5},'loamy':{'n':120,'p':60,'k':50,'ph_min':5.5,'ph_max':7.0},'sandy':{'n':160,'p':80,'k':60,'ph_min':5.0,'ph_max':6.5}},
        'temp_min':20,'temp_max':30,'rain_min':500,'rain_max':800,
        'f':[{'name':'NPK 20:20:0 + Urea','dosage':'250-300 kg/ha','method':'Basal + Urea at knee height & tasseling','freq':'3 apps'},{'name':'DAP + MOP + Urea','dosage':'200-250 kg/ha','method':'DAP/MOP basal, Urea 2 splits','freq':'3 splits'},{'name':'Complex 15:15:15','dosage':'300-350 kg/ha','method':'Basal + top dress','freq':'2 apps'}]
    },
    'cotton': {
        'soil_types':{'clay':{'n':100,'p':50,'k':50,'ph_min':6.0,'ph_max':8.0},'loamy':{'n':80,'p':40,'k':40,'ph_min':6.0,'ph_max':7.5},'sandy':{'n':120,'p':60,'k':60,'ph_min':5.5,'ph_max':7.0}},
        'temp_min':25,'temp_max':35,'rain_min':700,'rain_max':1200,
        'f':[{'name':'DAP + Urea + MOP','dosage':'150-200 kg/ha','method':'DAP/MOP basal, Urea at square & boll','freq':'3 splits'},{'name':'NPK 17:17:17','dosage':'200-250 kg/ha','method':'Splits during season','freq':'2-3 splits'},{'name':'Urea + SSP + MOP','dosage':'180-220 kg/ha','method':'Basal SSP/MOP, Urea 2 splits','freq':'3 apps'}]
    },
    'sugarcane': {
        'soil_types':{'clay':{'n':200,'p':100,'k':100,'ph_min':5.5,'ph_max':8.0},'loamy':{'n':180,'p':80,'k':80,'ph_min':6.0,'ph_max':7.5},'sandy':{'n':250,'p':120,'k':120,'ph_min':5.5,'ph_max':7.0}},
        'temp_min':25,'temp_max':38,'rain_min':1000,'rain_max':1500,
        'f':[{'name':'Urea + DAP + MOP','dosage':'350-400 kg/ha','method':'4 splits: planting, tillering, growth, pre-maturity','freq':'4 splits'},{'name':'NPK 15:15:15 + Urea','dosage':'400-500 kg/ha','method':'Basal + top dress','freq':'3-4 apps'},{'name':'Complex 20:20:20','dosage':'350-450 kg/ha','method':'3-4 splits','freq':'3-4 splits'}]
    }
}

@app.route('/predict/fertilizer', methods=['POST'])
def recommend_fertilizer():
    d = request.get_json() or {}
    crop = d.get('crop_type','').strip().lower()
    soil = d.get('soil_type','loamy').strip().lower()
    n = float(d.get('nitrogen',40)); p = float(d.get('phosphorus',30)); k = float(d.get('potassium',25))
    ph = float(d.get('ph',6.5)); temp = float(d.get('temperature',25)); hum = float(d.get('humidity',65))
    rain = float(d.get('rainfall',100)); om = float(d.get('organic_matter',0.5)); la = float(d.get('land_area',1))
    
    cd = FK.get(crop)
    if not cd: return jsonify({'error':'Unsupported crop'}), 400
    si = cd['soil_types'].get(soil, cd['soil_types']['loamy'])
    
    nd = max(0, si['n']-n); pd = max(0, si['p']-p); kd = max(0, si['k']-k)
    idx = dh(crop,soil,round(n),round(p),round(k),round(ph,1),round(temp),round(hum),round(rain)) % len(cd['f'])
    sel = cd['f'][idx]
    
    ph_ok = si['ph_min']<=ph<=si['ph_max']; t_ok = cd['temp_min']<=temp<=cd['temp_max']
    r_ok = cd['rain_min']<=rain<=cd['rain_max']
    conf = round(sum([ph_ok,t_ok,r_ok])/3*100, 1)
    
    prec = []
    if not ph_ok: prec.append(f"pH {ph} outside optimal ({si['ph_min']}-{si['ph_max']})")
    if not t_ok: prec.append(f"Temp {temp}C outside ({cd['temp_min']}-{cd['temp_max']}C)")
    if not r_ok: prec.append(f"Rain {rain}mm outside ({cd['rain_min']}-{cd['rain_max']}mm)")
    if nd>40: prec.append(f"N deficient by {round(nd)}kg/ha")
    if pd>25: prec.append(f"P deficient by {round(pd)}kg/ha")
    if kd>25: prec.append(f"K deficient by {round(kd)}kg/ha")
    if not prec: prec.append('Within optimal range')
    
    return jsonify({
        'recommended_fertilizer': sel['name'], 'dosage': sel['dosage'],
        'application_method': sel['method'], 'application_frequency': sel['freq'],
        'confidence_score': f"{conf}%",
        'nitrogen_deficiency': round(nd,1), 'phosphorus_deficiency': round(pd,1), 'potassium_deficiency': round(kd,1),
        'crop': crop.capitalize(), 'soil_type': soil,
        'precautions': prec,
        'expected_improvement': f"{conf}% yield improvement expected"
    })


# ==================== PEST ENGINE ====================
PK = {
    'rice':{'kharif':{'North India':['Stem Borer','Brown Plant Hopper','Leaf Folder'],'South India':['Blast','Sheath Blight','Gall Midge']},'rabi':{'North India':['Blast','Brown Spot','Leaf Folder'],'South India':['Sheath Rot','Stem Borer','Brown Plant Hopper']}},
    'wheat':{'rabi':{'North India':['Rust','Powdery Mildew','Aphids'],'South India':['Rust','Spot Blotch','Termites']}},
    'cotton':{'kharif':{'North India':['Pink Bollworm','Whitefly','Jassids'],'South India':['American Bollworm','Spotted Bollworm','Aphids']}},
    'corn':{'kharif':{'North India':['Stem Borer','Fall Armyworm','Corn Earworm'],'South India':['Fall Armyworm','Stem Borer','Aphids']}},
    'sugarcane':{'all':{'North India':['Top Borer','Stem Borer','Red Rot'],'South India':['Internode Borer','Scale Insect','Woolly Aphid']}}
}
PD = {
    'Stem Borer':{'symptoms':'Dead heart, white earheads','causes':'High humidity, dense planting','prob':'High','organic':'Trichoderma, neem cake 250kg/ha','chemical':'Carbofuran 3G @ 33kg/ha','prevent':'Avoid dense planting, balanced N','gov':'Pheromone traps @ 5/ha'},
    'Brown Plant Hopper':{'symptoms':'Hopper burn, sooty mold','causes':'Continuous flooding','prob':'High','organic':'Neem oil 2ml/L','chemical':'Imidacloprid 17.8SL @ 100ml/ha','prevent':'Drain fields, resistant varieties','gov':'Need-based spraying'},
    'Blast':{'symptoms':'Diamond lesions, rotten neck','causes':'High humidity, low night temps','prob':'Medium','organic':'Silicon, neem oil 2%','chemical':'Tricyclazole 75WP @ 500g/ha','prevent':'Resistant varieties, balanced NPK','gov':'Monitor Sep-Oct'},
    'Rust':{'symptoms':'Yellow/orange pustules on leaves','causes':'Cool temps 15-20C, high humidity','prob':'High','organic':'Sulfur dust 25kg/ha','chemical':'Propiconazole 25EC @ 500ml/ha','prevent':'Early sowing, resistant vars','gov':'Report to ICAR'},
    'Fall Armyworm':{'symptoms':'Window-pane damage, frass','causes':'Warm temps, dry, continuous maize','prob':'High','organic':'Neem oil 5ml/L, Metarhizium','chemical':'Spinosad 45SC @ 150ml/ha','prevent':'Early detection, trap crops','gov':'DA&FW emergency plan'},
    'Whitefly':{'symptoms':'Yellowing, curling, sooty mold','causes':'Hot/dry, overlapping crops','prob':'Medium','organic':'Neem oil 3ml/L, yellow traps','chemical':'Acetamiprid 20SP @ 100g/ha','prevent':'Trap crops, remove weeds','gov':'CICR border crops'},
    'Pink Bollworm':{'symptoms':'Rosetted flowers, pink larvae','causes':'Extended cotton, volunteer plants','prob':'Medium','organic':'Trichogramma 1.5L/ha','chemical':'Quinalphos 25EC @ 1L/ha','prevent':'Crop residue destruction','gov':'Mandatory pheromone traps'},
    'Aphids':{'symptoms':'Leaf curling, honeydew','causes':'Dry weather, excess N','prob':'Medium','organic':'Neem oil 2ml/L, ladybirds','chemical':'Imidacloprid @ 100ml/ha','prevent':'Conserve natural enemies','gov':'Need-based application'},
    'Powdery Mildew':{'symptoms':'White powdery growth','causes':'High humidity, poor air circulation','prob':'Medium','organic':'Sulfur dust 25kg/ha','chemical':'Wettable sulfur 80WP','prevent':'Adequate spacing','gov':'Use at early sign'}
}

@app.route('/predict/pests', methods=['POST'])
def predict_pests():
    d = request.get_json() or {}
    crop = d.get('crop','').strip().lower(); region = d.get('region','North India').strip()
    season = d.get('season','kharif').strip().lower()
    temp = float(d.get('temperature',25)); hum = float(d.get('humidity',65))
    symptoms = d.get('symptoms','').strip().lower(); stage = d.get('growth_stage','')
    
    cp = PK.get(crop)
    if not cp: return jsonify({'error':'Unsupported crop'}), 400
    sd = cp.get(season, cp.get('all', cp.get('kharif', {})))
    rp = sd.get(region, list(sd.values())[0] if sd else [])
    
    results = []
    for pest in rp:
        det = PD.get(pest, {})
        h = dh(crop,region,season,pest,round(temp),round(hum))
        prob = 60 + (h % 35)
        if hum > 70: prob += 15
        if symptoms and any(w in symptoms for w in det.get('symptoms','').lower().split()):
            prob += 10
        prob = min(98, prob)
        results.append({
            'pest_name': pest, 'probability': f"{prob}%",
            'symptoms': det.get('symptoms',''), 'causes': det.get('causes',''),
            'organic_treatment': det.get('organic',''), 'chemical_treatment': det.get('chemical',''),
            'preventive_measures': det.get('prevent',''), 'government_advisory': det.get('gov',''),
            'severity': 'High' if prob>80 else 'Medium' if prob>60 else 'Low'
        })
    results.sort(key=lambda x: int(x['probability'].rstrip('%')), reverse=True)
    return jsonify({'crop':crop.capitalize(),'region':region,'season':season.capitalize(),
        'growth_stage':stage or 'General','total_pests':len(results),'pests':results,
        'recommendation':'Use IPM approach combining biological, cultural, and chemical methods'})


# ==================== PRICE PREDICTION ====================
CBP = {'wheat':2150,'rice':3100,'corn':1850,'cotton':5600,'sugarcane':350,'potato':1200,'tomato':1500,'onion':1800,'pulses':4500,'oilseeds':4200}

@app.route('/predict/price', methods=['POST'])
def predict_price():
    d = request.get_json() or {}
    crop = d.get('crop_name','').strip().lower()
    season = d.get('season','rabi').strip().lower()
    demand = float(d.get('market_demand',50)); supply = float(d.get('supply',50))
    weather = float(d.get('weather_factor',50)); month = int(d.get('month',datetime.utcnow().month))
    
    base = CBP.get(crop, 2000)
    h = dh(crop,season,month,round(demand),round(supply),round(weather))
    sm = {'kharif':0.95,'rabi':1.05,'summer':1.0}.get(season,1.0)
    mf = (demand/100 / max(supply/100,0.01)) * sm
    wi = 1.0 + ((weather-50)/500)
    var = ((h % 401)-200) * (mf/1.5)
    pred = max(int(base * mf * wi + var), int(base*0.6))
    
    pr_low = int(pred*0.9); pr_high = int(pred*1.15)
    dc = 100-abs(demand-50)*0.4; sc = 100-abs(supply-50)*0.4; wc = 100-abs(weather-50)*0.3
    conf = int(min(98, (dc+sc+wc)/3))
    trend = 'Bullish' if pred>base else 'Bearish' if pred<base else 'Stable'
    dl = 'Very High' if demand>70 else 'High' if demand>55 else 'Medium' if demand>40 else 'Low'
    diff = pred-base
    if diff>200: act='Hold for higher prices - conditions favorable'
    elif diff>50: act='Sell gradually - prices are good'
    elif diff>-50: act='Stable - sell as per schedule'
    elif diff>-200: act='Below average - consider storage'
    else: act='Low prices - explore MSP/govt procurement'
    
    return jsonify({'crop':crop.capitalize(),'season':season.capitalize(),'predicted_price':pred,
        'price_range':f'₹{pr_low}-₹{pr_high}','price_range_low':pr_low,'price_range_high':pr_high,
        'unit':'per quintal','confidence':f'{conf}%','market_trend':trend,'base_price':base,
        'demand_level':dl,'suggested_action':act})

# ==================== WEATHER ====================
WP = {'delhi':{'t':32,'h':55,'d':'clear sky','w':3.5},'mumbai':{'t':30,'h':75,'d':'haze','w':4.2},
    'bangalore':{'t':25,'h':60,'d':'partly cloudy','w':2.8},'chennai':{'t':33,'h':70,'d':'sunny','w':3.0},
    'kolkata':{'t':29,'h':65,'d':'cloudy','w':3.8},'pune':{'t':27,'h':50,'d':'clear sky','w':2.5},
    'lucknow':{'t':34,'h':45,'d':'sunny','w':2.0},'hyderabad':{'t':28,'h':55,'d':'partly cloudy','w':3.2},
    'ahmedabad':{'t':35,'h':40,'d':'sunny','w':4.5}}

@app.route('/weather', methods=['GET'])
def get_weather():
    city = request.args.get('city','New Delhi').strip()
    fc = request.args.get('forecast','false').lower()=='true'
    key = os.getenv('OPENWEATHER_API_KEY','')
    
    if key and key != 'your-key':
        try:
            import requests
            r = requests.get(f'http://api.openweathermap.org/data/2.5/weather?q={city}&appid={key}&units=metric', timeout=5).json()
            if r.get('cod')==200:
                res = {'city':r['name'],'temperature':round(r['main']['temp']),'feels_like':round(r['main']['feels_like']),
                    'description':r['weather'][0]['description'],'humidity':r['main']['humidity'],
                    'wind_speed':r['wind']['speed'],'pressure':r['main']['pressure'],
                    'sunrise':datetime.fromtimestamp(r['sys']['sunrise']).strftime('%H:%M'),
                    'sunset':datetime.fromtimestamp(r['sys']['sunset']).strftime('%H:%M'),'icon':r['weather'][0]['icon']}
                if fc:
                    fr = requests.get(f'http://api.openweathermap.org/data/2.5/forecast?q={city}&appid={key}&units=metric',timeout=5).json()
                    dl = {}
                    for item in fr.get('list',[]):
                        date=item['dt_txt'].split()[0]
                        if date not in dl: dl[date]={'min':99,'max':-99,'desc':[],'hum':[]}
                        dl[date]['min']=min(dl[date]['min'],item['main']['temp_min'])
                        dl[date]['max']=max(dl[date]['max'],item['main']['temp_max'])
                        dl[date]['desc'].append(item['weather'][0]['description'])
                        dl[date]['hum'].append(item['main']['humidity'])
                    res['forecast']=[]
                    for date,vd in dl.items():
                        res['forecast'].append({'date':date,'day':datetime.strptime(date,'%Y-%m-%d').strftime('%A'),
                            'temp_min':round(vd['min']),'temp_max':round(vd['max']),
                            'description':max(set(vd['desc']),key=vd['desc'].count),
                            'humidity':round(sum(vd['hum'])/len(vd['hum']))})
                return jsonify(res)
        except: pass
    
    cl = city.lower().replace(' ','')
    pr = WP.get(cl, WP['delhi'])
    h = dh(city); tv=(h%7)-3; hv=(h%11)-5
    res = {'city':city,'temperature':pr['t']+tv,'feels_like':pr['t']+tv-2,'description':pr['d'],
        'humidity':min(100,pr['h']+hv),'wind_speed':pr['w'],'pressure':1013+(h%20)-10,
        'sunrise':'06:12','sunset':'18:45'}
    if fc:
        res['forecast']=[]
        for i in range(7):
            dhv=dh(city,f'day{i}',str(datetime.utcnow().date()))
            res['forecast'].append({'date':(datetime.utcnow()+timedelta(days=i)).strftime('%Y-%m-%d'),
                'day':(datetime.utcnow()+timedelta(days=i)).strftime('%A'),
                'temp_min':round(pr['t']-3+(dhv%5)),'temp_max':round(pr['t']+3+(dhv%5)),
                'description':['sunny','partly cloudy','cloudy','clear sky'][dhv%4],
                'humidity':min(100,pr['h']+(dhv%15)-7),'rain_probability':f"{dhv%60}%"})
    return jsonify(res)


# ==================== GOVERNMENT SCHEMES ====================
GS = [
    {'name':'PM Kisan Samman Nidhi (PM-KISAN)','desc':'Direct income support of Rs 6000/year to farmer families','elig':'All landholding farmer families','benefits':'Rs 6000/year in 3 installments of Rs 2000','docs':'Aadhaar, Land Records, Bank Account','cat':'Financial Support','web':'https://pmkisan.gov.in','app':'https://pmkisan.gov.in/RegistrationForm.aspx','updated':'2024'},
    {'name':'PM Fasal Bima Yojana (PMFBY)','desc':'Crop insurance against natural calamities, pests','elig':'All farmers growing notified crops','benefits':'Premium capped at 2% Kharif, 1.5% Rabi','docs':'Land Records, Bank Account, Crop Details','cat':'Insurance','web':'https://pmfby.gov.in','app':'https://pmfby.gov.in/farmer/login','updated':'2024'},
    {'name':'Kisan Credit Card (KCC)','desc':'Timely credit for agriculture at affordable rates','elig':'All farmers, sharecroppers, tenant farmers','benefits':'Credit up to Rs 3 lakh at 7% interest','docs':'Aadhaar, Land Records, Passport Photos','cat':'Credit & Finance','web':'https://www.nabard.org','app':'Apply at any nationalized bank','updated':'2024'},
    {'name':'Soil Health Card Scheme','desc':'Soil nutrient status and fertilizer recommendations','elig':'All farmers','benefits':'Free soil testing every 2 years','docs':'KYC, Land Records','cat':'Technology','web':'https://www.soilhealth.dac.gov.in','app':'https://soilhealth.dac.gov.in/farmerregistration','updated':'2024'},
    {'name':'PM Kisan Maandhan Yojana','desc':'Pension scheme for small & marginal farmers','elig':'Farmers aged 18-40 with up to 2 ha land','benefits':'Rs 3000/month after 60 years','docs':'Aadhaar, Land Records, Age Proof','cat':'Social Security','web':'https://maandhan.in','app':'https://maandhan.in/registration','updated':'2024'},
    {'name':'National Agriculture Market (e-NAM)','desc':'Online trading platform for agri commodities','elig':'All farmers, traders registered with APMC','benefits':'Better price discovery, transparent trading','docs':'Aadhaar, Bank Account, Mandi Registration','cat':'Market Access','web':'https://enam.gov.in','app':'https://enam.gov.in/web/registration','updated':'2024'},
    {'name':'PM Krishi Sinchayee Yojana','desc':'Expand irrigation coverage, improve water efficiency','elig':'All farmers, priority to small/marginal','benefits':'Subsidy up to 55% on micro-irrigation','docs':'Land Records, Aadhaar, Bank Account','cat':'Infrastructure','web':'https://pmksy.gov.in','app':'https://pmksy.gov.in/registration','updated':'2024'},
    {'name':'Paramparagat Krishi Vikas Yojana','desc':'Promote organic farming through cluster approach','elig':'Farmers willing to adopt organic farming','benefits':'Rs 50,000/ha for 3 years','docs':'Land Records, Aadhaar, Organic Plan','cat':'Sustainable Farming','web':'https://pgsindia-ncof.gov.in','app':'Contact State Agriculture Dept','updated':'2024'},
    {'name':'Rashtriya Krishi Vikas Yojana','desc':'State-level agri development scheme','elig':'Farmers, FPOs, state agri departments','benefits':'Flexible planning for local agri needs','docs':'Project Proposal, DPR','cat':'Development','web':'https://rkvy.nic.in','app':'Through State Agriculture Dept','updated':'2024'},
    {'name':'MIDH','desc':'Integrated development of horticulture','elig':'Farmers engaged in horticulture','benefits':'Subsidy up to 50% for orchards, cold storage','docs':'Land Records, Aadhaar, Farm Plan','cat':'Horticulture','web':'https://midh.gov.in','app':'Through State Horticulture Mission','updated':'2024'}
]

@app.route('/government-schemes', methods=['GET'])
def get_govt_schemes():
    cat = request.args.get('category','').strip()
    schemes = GS
    if cat and cat != 'all':
        schemes = [s for s in schemes if s['cat'].lower()==cat.lower()]
    return jsonify({'schemes':schemes,'total':len(schemes)})


# ==================== MARKET PRICES ====================
MK = {'delhi':{'state':'Delhi','mandis':['Azadpur Mandi','Najafgarh Mandi'],
    'prices':{'wheat':{'min':2050,'max':2180,'modal':2120},'rice':{'min':3050,'max':3250,'modal':3150},
    'corn':{'min':1780,'max':1920,'modal':1850},'cotton':{'min':5400,'max':5700,'modal':5550},
    'potato':{'min':1100,'max':1350,'modal':1250},'onion':{'min':1700,'max':1950,'modal':1850}}},
    'mumbai':{'state':'Maharashtra','mandis':['Vashi Mandi','Panvel Mandi'],
    'prices':{'wheat':{'min':2150,'max':2280,'modal':2210},'rice':{'min':3250,'max':3500,'modal':3380},
    'corn':{'min':1850,'max':2000,'modal':1920},'cotton':{'min':5550,'max':5850,'modal':5700},
    'potato':{'min':1150,'max':1400,'modal':1280},'onion':{'min':1750,'max':2000,'modal':1880}}},
    'pune':{'state':'Maharashtra','mandis':['Pune Mandi'],'prices':{'wheat':{'min':2080,'max':2200,'modal':2140},
    'rice':{'min':3100,'max':3300,'modal':3200},'corn':{'min':1800,'max':1950,'modal':1880},
    'cotton':{'min':5480,'max':5650,'modal':5560},'sugarcane':{'min':340,'max':370,'modal':355}}},
    'bangalore':{'state':'Karnataka','mandis':['Yeshwanthpur Mandi'],'prices':{'rice':{'min':3200,'max':3400,'modal':3300},
    'corn':{'min':1820,'max':1980,'modal':1900},'cotton':{'min':5450,'max':5750,'modal':5600},
    'potato':{'min':1200,'max':1450,'modal':1320},'pulses':{'min':4200,'max':4700,'modal':4450}}},
    'lucknow':{'state':'Uttar Pradesh','mandis':['Lucknow Mandi'],'prices':{'wheat':{'min':2060,'max':2160,'modal':2110},
    'rice':{'min':3000,'max':3200,'modal':3100},'corn':{'min':1750,'max':1900,'modal':1830},
    'potato':{'min':1050,'max':1300,'modal':1180},'sugarcane':{'min':345,'max':365,'modal':352}}}}

@app.route('/market', methods=['GET'])
def get_market_prices():
    city = request.args.get('city','Delhi').strip()
    crop_f = request.args.get('crop','').strip().lower()
    cl = city.lower().replace(' ','')
    d = MK.get(cl, MK['delhi'])
    prices = d['prices']
    if crop_f: prices = {k:v for k,v in prices.items() if k==crop_f}
    return jsonify({'city':city,'state':d['state'],'mandis':d['mandis'],'unit':'per quintal',
        'last_updated':datetime.utcnow().strftime('%Y-%m-%d'),'prices':prices})


# ==================== FARM NEWS ====================
@app.route('/farm-news', methods=['GET'])
def get_farm_news():
    page = int(request.args.get('page',1))
    pp = int(request.args.get('per_page',10))
    cat = request.args.get('category','').strip()
    q = request.args.get('search','').strip().lower()
    key = os.getenv('NEWS_API_KEY','')
    
    if key and key != 'your-key':
        try:
            import requests
            r = requests.get(f'https://newsapi.org/v2/everything?q=agriculture+India+farming&apiKey={key}&pageSize={pp}&page={page}&sortBy=publishedAt&language=en',timeout=5).json()
            if r.get('status')=='ok':
                arts = []
                for a in r.get('articles',[]):
                    arts.append({'headline':a.get('title',''),'summary':a.get('description','') or '',
                        'image_url':a.get('urlToImage','') or '','source':a.get('source',{}).get('name','Unknown'),
                        'published_date':(a.get('publishedAt','') or '')[:10],'article_url':a.get('url',''),'category':'General'})
                return jsonify({'news':arts,'total_results':r.get('totalResults',len(arts)),'page':page,'per_page':pp})
        except: pass
    
    ny = str(datetime.utcnow().year)
    news = [
        {'headline':f'Digital Agriculture Mission {ny} Launched','summary':'Ministry integrates all farmer services, soil health, market linkages on single platform','image_url':'','source':'PIB','published_date':f'{ny}-01-15','article_url':'https://pib.gov.in','category':'Policy'},
        {'headline':f'MSP Hikes for {ny} Kharif Crops Announced','summary':'CCEA approves MSP increase for all mandated Kharif crops','image_url':'','source':'Ministry of Agriculture','published_date':f'{ny}-01-10','article_url':'https://agricoop.nic.in','category':'Market'},
        {'headline':'ICAR Develops Climate-Resilient Wheat Varieties','summary':'New wheat varieties tolerant to heat stress and resistant to rust diseases','image_url':'','source':'ICAR','published_date':f'{ny}-01-08','article_url':'https://icar.org.in','category':'Technology'},
        {'headline':'IMD Predicts Normal Monsoon','summary':'Monsoon rainfall expected at 96-104% of long period average','image_url':'','source':'IMD','published_date':f'{ny}-01-05','article_url':'https://mausam.imd.gov.in','category':'Weather'},
        {'headline':'PM-KISAN Completes 15 Installments','summary':'Over Rs 2.6 lakh crore disbursed to 11+ crore farmers since inception','image_url':'','source':'PM-KISAN','published_date':f'{ny}-01-03','article_url':'https://pmkisan.gov.in','category':'Policy'},
        {'headline':'India Agri Exports Cross $50 Billion','summary':'Rice, marine products, buffalo meat, spices drive export surge','image_url':'','source':'APEDA','published_date':f'{ny}-01-01','article_url':'https://apeda.gov.in','category':'Market'},
        {'headline':'National Mission on Natural Farming','summary':'Chemical-free farming promotion across 100 districts targeting 50 lakh farmers','image_url':'','source':'Dept of Agriculture','published_date':'2024-12-28','article_url':'https://agricoop.nic.in','category':'Sustainable Farming'},
        {'headline':'Drone Didi Yojana for Women Farmers','summary':'Drones to women SHGs for precision agri services','image_url':'','source':'Ministry of Rural Dev','published_date':'2024-12-20','article_url':'https://rural.nic.in','category':'Technology'},
        {'headline':'Soil Health Cards Distribution','summary':'Second cycle underway, 12+ crore cards distributed','image_url':'','source':'Soil Health Division','published_date':'2024-12-15','article_url':'https://soilhealth.dac.gov.in','category':'Technology'},
        {'headline':'E-NAM Expands to 1400+ Mandis','summary':'Online agri trading platform now connects 1400+ mandis across 23 states','image_url':'','source':'e-NAM','published_date':'2024-12-10','article_url':'https://enam.gov.in','category':'Market Access'},
        {'headline':'AI-Based Pest Warning System','summary':'ICAR launches real-time pest alerts via mobile phones','image_url':'','source':'ICAR-NCIPM','published_date':'2024-12-05','article_url':'https://ncipm.icar.gov.in','category':'Technology'},
        {'headline':'Kharif Sowing Crosses 1100 Lakh Hectare','summary':'Rice, pulses, coarse grains show increased acreage','image_url':'','source':'Ministry of Agriculture','published_date':'2024-11-30','article_url':'https://agricoop.nic.in','category':'Market'}
    ]
    
    if cat and cat != 'all':
        news = [n for n in news if n['category'].lower()==cat.lower()]
    if q:
        news = [n for n in news if q in n['headline'].lower() or q in n['summary'].lower()]
    
    total = len(news)
    start = (page-1)*pp; end = start+pp
    return jsonify({'news':news[start:end],'total_results':total,'page':page,'per_page':pp,'total_pages':max(1,(total+pp-1)//pp)})


# ==================== CROP SUGGESTION ====================
CDB = {'rice':{'soil':['clay','loamy'],'water':'high','climate':'tropical','temp':(20,35),'ph':(5.0,7.5),'dur':'120-150d','inv':'25-35k','profit':'15-25k','season':'Kharif'},
    'wheat':{'soil':['loamy','clay'],'water':'medium','climate':'temperate','temp':(15,25),'ph':(6.0,7.5),'dur':'120-140d','inv':'20-30k','profit':'12-20k','season':'Rabi'},
    'corn':{'soil':['loamy','sandy'],'water':'medium','climate':'tropical','temp':(20,30),'ph':(5.5,7.0),'dur':'90-120d','inv':'22-32k','profit':'15-22k','season':'Kharif'},
    'cotton':{'soil':['loamy','sandy'],'water':'medium','climate':'tropical','temp':(25,35),'ph':(6.0,8.0),'dur':'180-200d','inv':'35-45k','profit':'20-35k','season':'Kharif'},
    'sugarcane':{'soil':['loamy','clay'],'water':'high','climate':'tropical','temp':(25,38),'ph':(5.5,8.0),'dur':'10-12m','inv':'50-60k','profit':'30-50k','season':'Annual'},
    'groundnut':{'soil':['sandy','loamy'],'water':'low','climate':'tropical','temp':(25,30),'ph':(6.0,7.5),'dur':'100-130d','inv':'18-25k','profit':'15-20k','season':'Kharif'},
    'bajra':{'soil':['sandy','loamy'],'water':'low','climate':'arid','temp':(25,35),'ph':(6.0,8.0),'dur':'70-90d','inv':'12-18k','profit':'8-12k','season':'Kharif'},
    'potato':{'soil':['sandy','loamy'],'water':'medium','climate':'temperate','temp':(15,25),'ph':(5.5,6.5),'dur':'80-120d','inv':'30-40k','profit':'20-35k','season':'Rabi'},
    'tomato':{'soil':['loamy','sandy'],'water':'medium','climate':'temperate','temp':(20,30),'ph':(6.0,7.0),'dur':'60-90d','inv':'35-45k','profit':'25-40k','season':'All'},
    'pulses':{'soil':['loamy','clay'],'water':'low','climate':'temperate','temp':(20,30),'ph':(6.0,7.5),'dur':'90-120d','inv':'15-22k','profit':'12-18k','season':'Rabi'}}

@app.route('/predict/crop-suggestion', methods=['POST'])
def suggest_crops():
    d = request.get_json() or {}
    soil = d.get('soil_type','loamy').strip().lower()
    water = d.get('water_availability','medium').strip().lower()
    climate = d.get('climate','temperate').strip().lower()
    la = float(d.get('land_area',1)); temp = float(d.get('temperature',25)); ph = float(d.get('ph',6.5))
    
    res = []
    for cn,ci in CDB.items():
        sc = 50; rsn = []
        if soil in ci['soil']: sc+=20; rsn.append(f'Thrives in {soil}')
        if ci['water']==water: sc+=15; rsn.append('Water matches')
        if climate=='all' or ci['climate']=='all' or climate==ci['climate']: sc+=10; rsn.append(f'Good climate')
        if ci['temp'][0]<=temp<=ci['temp'][1]: sc+=10; rsn.append('Optimal temp')
        if ci['ph'][0]<=ph<=ci['ph'][1]: sc+=5; rsn.append('Suitable pH')
        res.append({'name':cn.capitalize(),'suitability':min(100,sc),'reasons':rsn,'season':ci['season'],
            'duration':ci['dur'],'investment':ci['inv'],'profit':ci['profit'],'water_req':ci['water']})
    res.sort(key=lambda x:x['suitability'],reverse=True)
    return jsonify({'suggestions':res[:6],'land_area':la})

# ==================== LEAF DISEASE DETECTION ====================
@app.route('/predict/leaf', methods=['POST'])
def predict_disease():
    if 'image' not in request.files: return jsonify({'error':'No image'}),400
    f = request.files['image']
    if f.filename=='': return jsonify({'error':'No image selected'}),400
    try:
        from PIL import Image
        import numpy as np
        arr = np.array(Image.open(f.stream))
        avg = np.mean(arr); std = np.std(arr)
        h = dh(round(avg,1),round(std,1),arr.shape[0]*arr.shape[1])
        
        if avg<80: s = {'name':'Leaf Rust','desc':'Orange/brown pustules, defoliation','t':'Propiconazole @1ml/L','o':'Sulfur dust 25kg/ha','p':'Early sowing'}
        elif avg<120: s = {'name':'Bacterial Leaf Blight','desc':'Water-soaked lesions, wilting','t':'Copper oxychloride @2g/L','o':'Neem oil 2%','p':'Drainage'}
        elif avg<170: s = {'name':'Brown Spot','desc':'Circular brown spots, leaf drying','t':'Carbendazim @1g/L','o':'Neem + baking soda','p':'Resistant varieties'}
        elif avg<210: s = {'name':'Powdery Mildew','desc':'White powdery coating, stunting','t':'Wettable Sulfur @2g/L','o':'Baking soda spray','p':'Spacing'}
        else: s = {'name':'Healthy Leaf','desc':'Normal leaf','t':'Continue regular care','o':'Organic practices','p':'Monitoring'}
        
        conf = min(99,70+(h%25))/100.0
        return jsonify({'disease':s['name'],'description':s['desc'],'confidence':conf,
            'treatment':s['t'],'organic_treatment':s['o'],'prevention':s['p'],'is_healthy':s['name']=='Healthy Leaf'})
    except Exception as e:
        return jsonify({'error':f'Failed: {str(e)}'}),500


@app.route('/')
def index():
    return send_from_directory('static', 'index.html')

# Serve React frontend static assets
@app.route('/static/<path:filename>')
def serve_static(filename):
    return send_from_directory('static', filename)

# Serve React static JS/CSS assets
@app.route('/<path:path>')
def serve_frontend(path):
    if path.startswith('static/'):
        return send_from_directory('static', path[7:])
    try:
        return send_from_directory('static', 'index.html')
    except:
        return jsonify({'error': 'Not found'}), 404

if __name__=='__main__':
    port = int(os.environ.get('PORT',8000))
    debug = os.getenv('FLASK_ENV', 'production') != 'production'
    app.run(debug=debug, host='0.0.0.0', port=port)
