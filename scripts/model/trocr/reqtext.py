"""Random exam-request lines (French mostly, some English) like doctors write them."""
import random
R = random

PREFIX = ['Rx', 'RX', 'Radio', 'Radiographie', 'Radiographie du', 'Radiographie de la', 'Cliché', 'Clichés', 'Bilan radio', 'Rx std', 'Radio standard', 'Faire', 'Merci de faire', 'Merci de réaliser', 'Demande de', 'Rx de', 'Radio de', 'X-ray', 'Xray']
PARTS = ['thorax', 'Thorax', 'poumons', 'pulmonaire', 'Radio pulmonaire', 'Télé thorax', 'ASP', 'abdomen', 'Abdomen sans préparation', 'épaule', 'Épaule', 'épaules', 'clavicule', 'coude', 'coudes', 'avant-bras', 'poignet', 'poignets', 'scaphoïde', 'carpe', 'main', 'mains', 'doigt', 'pouce', '2e doigt', '5e doigt', 'bassin', 'Bassin', 'hanche', 'hanches', 'fémur', 'genou', 'Genou', 'genoux', 'rotule', 'jambe', 'tibia', 'cheville', 'chevilles', 'pied', 'pieds', 'calcanéum', 'avant-pied', 'orteil', 'gros orteil', 'rachis cervical', 'Rachis cervical', 'rachis dorsal', 'rachis lombaire', 'Rachis lombaire', 'rachis lombo-sacré', 'charnière', 'sacrum', 'coccyx', 'crâne', 'Crâne', 'sinus', 'Sinus', 'massif facial', 'os propres du nez', 'mandibule', 'grill costal', 'côtes', 'humérus', 'rachis entier', 'chest', 'knee', 'ankle', 'wrist', 'shoulder', 'hip', 'pelvis', 'elbow', 'hand', 'foot', 'C-spine', 'L-spine', 'skull', 'cervical', 'lombaire', 'Lomb.', 'Cerv.', 'Thx', 'RP', 'CXR', 'KUB']
SIDE = ['D', 'G', 'Dt', 'Dte', 'Gche', 'droit', 'droite', 'gauche', 'bilatéral', 'bilat', 'bilatérale', 'R', 'L', 'right', 'left', 'bilateral', 'D+G', 'D et G', '(D)', '(G)', 'Droit', 'Gauche']
VIEWS = ['F+P', 'F/P', 'F + P', 'face + profil', 'face et profil', 'Face + Profil', 'face', 'de face', 'profil', 'F + 3/4', 'F+3/4', '3/4', 'face + 3/4', '2 incidences', '3 incidences', 'AP', 'PA', 'Lat', 'AP + Lat', 'AP/Lat', 'oblique', 'profil de Lamy', 'Lamy', '+ Lamy', 'Blondeau', 'Incidence de Blondeau', 'Hirtz', 'incidence de Hirtz', 'Schuss', 'en schuss', 'DFP 30°', 'DFP 30 60 90', 'défilé fémoro-patellaire', 'défilé', 'faux profil de Lequesne', 'Lequesne', 'Lauenstein', 'RI RE', 'RI + RE', 'rotation interne', 'rotation externe', 'bouche ouverte', 'C1 C2', 'C1-C2', 'C1C2 bouche ouverte', 'en charge', 'debout', 'couché', 'au lit', 'debout et couché', 'incidences scaphoïdiennes', 'série scaphoïde', 'Waters', 'Y view', 'skyline', 'odontoid', 'mortaise', 'Meary', 'Neer', 'Garth', 'Bernageau', 'Railhac', 'Ferguson', 'De Sèze', 'grand cliché', 'cliché centré', 'face haute', 'face basse', 'inspiration', 'expiration', '2 views', 'AP + lateral']
CLIN = ['suspicion fracture', 'susp. fracture', 'suspicion de fracture', 'fracture ?', 'Fx ?', 'chute', 'chute de sa hauteur', 'traumatisme', 'trauma', 'AVP', 'douleur', 'douleurs', 'gonalgie', 'lombalgie', 'lombalgie chronique', 'lombosciatique', 'cervicalgie', 'dorsalgie', 'coxalgie', 'scapulalgie', 'sinusite ?', 'sinusite maxillaire', 'occlusion ?', 'syndrome occlusif', 'toux fébrile', 'pneumopathie ?', 'dyspnée', 'fièvre', 'bilan pré-op', 'contrôle', 'contrôle post-op', 'contrôle J+7', 'contrôle à 6 semaines', 'entorse', 'entorse cheville', 'gonarthrose', 'coxarthrose', 'arthrose', 'tuméfaction', 'impotence fonctionnelle', 'boiterie', 'corps étranger', 'luxation ?', 'urgent', 'URGENT', 'à faire en urgence', 'merci', 'Merci', 'Merci, confraternellement', 'Cordialement', 'Bilan', 'patient de 54 ans', 'enfant 8 ans', 'chute à vélo', 'accident de sport', 'post-chute', 'déformation', 'oedème', 'ecchymose', 'crépitements', 'craquement', 'ostéoporose', 'PR', 'SPA', 'goutte ?', 'tendinite', 'conflit sous-acromial', 'rupture coiffe ?', 'ostéosynthèse', 'PTH', 'PTG', 'plâtre', 'sous plâtre', 'ablation plâtre', 'J15', 'cs ortho', 'à montrer au chirurgien', 'stp', 'SVP', 'TDM ?', 'IRM si besoin', 'échographie', 'scanner', 'écho abdominale']
NAMES = ['Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Richard', 'Petit', 'Durand', 'Leroy', 'Moreau', 'Simon', 'Laurent', 'Lefebvre', 'Michel', 'Garcia', 'David', 'Bertrand', 'Roux', 'Vincent', 'Fournier', 'Morel', 'Girard', 'André', 'Lefèvre', 'Mercier', 'Dupont', 'Lambert', 'Bonnet', 'François', 'Martinez', 'Benali', 'Haddad', 'Mansouri', 'Ounissi', 'Belkacem', 'Trabelsi', 'Nguyen', 'Diallo']
FIRST = ['Jean', 'Marie', 'Pierre', 'Sophie', 'Ahmed', 'Fatima', 'Luc', 'Claire', 'Mohamed', 'Nadia', 'Paul', 'Julie', 'Karim', 'Amel', 'Yassine', 'Inès']

def date():
    d, m, y = R.randint(1, 28), R.randint(1, 12), R.choice([2024, 2025, 2026, 2027])
    return R.choice([f'{d:02d}/{m:02d}/{y}', f'{d}/{m}/{str(y)[2:]}', f'le {d:02d}/{m:02d}/{y}', f'{d} {R.choice(["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"])} {y}'])

def exam():
    parts = []
    if R.random() < 0.55: parts.append(R.choice(PREFIX))
    parts.append(R.choice(PARTS))
    if R.random() < 0.55: parts.append(R.choice(SIDE))
    k = R.choice([0, 1, 1, 1, 2, 2, 3])
    for i in range(k):
        v = R.choice(VIEWS)
        parts.append(v if i == 0 or v.startswith('+') else R.choice(['+', '+', 'et', ',', '/', '']) + ' ' + v)
    s = ' '.join(p for p in parts if p).replace('  ', ' ')
    if R.random() < 0.15: s += ' + ' + R.choice(PARTS) + (' ' + R.choice(VIEWS) if R.random() < 0.5 else '')
    return s

def line():
    r = R.random()
    if r < 0.55: s = exam()
    elif r < 0.75: s = R.choice(CLIN) + (' ' + R.choice(CLIN) if R.random() < 0.25 else '') + (' ?' if R.random() < 0.1 else '')
    elif r < 0.82: s = R.choice(['Dr', 'Dr.', 'Docteur', 'Pr']) + ' ' + R.choice(NAMES)
    elif r < 0.9: s = R.choice(['M.', 'Mme', 'Mr', 'Mlle', 'Patient :', 'Nom :', 'Enfant']) + ' ' + R.choice(FIRST) + ' ' + R.choice(NAMES).upper()
    elif r < 0.95: s = date()
    else: s = R.choice(['Service des urgences', 'Urgences', 'Consultation', 'Ordonnance', 'Demande d\'examen', 'Renseignements cliniques :', 'Examen demandé :', 'Indication :', 'Imagerie', 'Radiologie', 'Pédiatrie', 'Orthopédie', 'Rhumatologie', 'Pneumologie'])
    u = R.random()
    if u < 0.08: s = s.upper()
    elif u < 0.12: s = s.lower()
    if R.random() < 0.08: s = s.replace('é', 'e').replace('è', 'e').replace('ï', 'i').replace('ô', 'o').replace('â', 'a')
    return s

if __name__ == '__main__':
    for _ in range(30): print(line())
