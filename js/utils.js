// GIRAS - Utilitaires JavaScript

// Hash simple pour les mots de passe (en production, utiliser bcrypt côté serveur)
const hashPassword = (password) => {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString(16);
};

// Génération de code unique
const generateCode = (prefix = '', length = 6) => {
    const chars = '0123456789';
    let result = prefix;
    const timestamp = Date.now().toString(36);
    result += timestamp.substring(timestamp.length - (length - prefix.length - 2));
    while (result.length < length) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result.substring(0, length).toUpperCase();
};

// Générer un ID unique
const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

// Formater la date
const formatDate = (date) => {
    if (!date) return '-';
    const d = new Date(date);
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('fr-FR');
};

const formatDateTime = (date) => {
    if (!date) return '-';
    const d = new Date(date);
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleString('fr-FR');
};

// Obtenir la date du jour au format ISO
const getToday = () => {
    return new Date().toISOString().split('T')[0];
};

// Calculer la différence en jours
const daysDiff = (date1, date2) => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffTime = d2 - d1;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Calculer la criticité d'un risque
const calculateCriticity = (impact, probability, efficacite) => {
    return parseInt(impact || 1) * parseInt(probability || 1) * parseInt(efficacite || 1);
};

// Obtenir le niveau de criticité
const getCriticityLevel = (score) => {
    if (score <= 9) return { level: 'Risque faible', color: 'bg-risk-low', textColor: 'text-white', range: '1-9' };
    if (score <= 18) return { level: 'Risque modéré', color: 'bg-risk-moderate', textColor: 'text-white', range: '10-18' };
    if (score <= 36) return { level: 'Risque significatif', color: 'bg-risk-significant', textColor: 'text-white', range: '19-36' };
    return { level: 'Risque critique', color: 'bg-risk-critical', textColor: 'text-white', range: '37-64' };
};

// Couleur de la cellule de la matrice des risques
const getRiskMatrixColor = (impact, probability) => {
    const score = impact * probability;
    if (score <= 2) return 'bg-risk-low';
    if (score <= 6) return 'bg-risk-moderate';
    if (score <= 12) return 'bg-risk-significant';
    return 'bg-risk-critical';
};

// Obtenir le trimestre d'une date
const getQuarter = (date) => {
    const month = new Date(date).getMonth();
    return Math.floor(month / 3) + 1;
};

// Obtenir le semestre d'une date
const getSemester = (date) => {
    const month = new Date(date).getMonth();
    return month < 6 ? 1 : 2;
};

// Générer les périodes pour un indicateur ou une action
const generatePeriods = (dateDebut, dateFin, periodicite) => {
    const periods = [];
    const start = new Date(dateDebut);
    const end = new Date(dateFin);
    
    if (periodicite === 'Non' || !periodicite) {
        return [{
            date_debut: dateDebut,
            date_fin: dateFin,
            periode: 'Seul'
        }];
    }
    
    let current = new Date(start);
    let periodIndex = 0;
    
    while (current <= end) {
        let periodEnd = new Date(current);
        let periodLabel = '';
        
        switch (periodicite) {
            case 'Hebdomadaire':
                periodEnd.setDate(periodEnd.getDate() + 7);
                const weekNum = getWeekNumber(current);
                periodLabel = `S${weekNum.toString().padStart(2, '0')}-${current.getFullYear()}`;
                break;
            case 'Mensuelle':
            case 'Mensuel':
                periodEnd.setMonth(periodEnd.getMonth() + 1);
                periodLabel = `${(current.getMonth() + 1).toString().padStart(2, '0')}-${current.getFullYear()}`;
                break;
            case 'Trimestrielle':
            case 'Trimestriel':
                periodEnd.setMonth(periodEnd.getMonth() + 3);
                periodLabel = `T${getQuarter(current)}-${current.getFullYear()}`;
                break;
            case 'Semestrielle':
            case 'Semestriel':
                periodEnd.setMonth(periodEnd.getMonth() + 6);
                periodLabel = `S${getSemester(current)}-${current.getFullYear()}`;
                break;
            case 'Annuelle':
            case 'Annuel':
                periodEnd.setFullYear(periodEnd.getFullYear() + 1);
                periodLabel = `${current.getFullYear()}`;
                break;
            default:
                return [{
                    date_debut: dateDebut,
                    date_fin: dateFin,
                    periode: 'Seul'
                }];
        }
        
        if (periodEnd > end) periodEnd = end;
        
        periods.push({
            date_debut: current.toISOString().split('T')[0],
            date_fin: periodEnd.toISOString().split('T')[0],
            periode: periodLabel
        });
        
        current = new Date(periodEnd);
        periodIndex++;
        
        if (periodIndex > 100) break; // Sécurité
    }
    
    return periods;
};

// Obtenir le numéro de semaine
const getWeekNumber = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 4 - (d.getDay() || 7));
    const yearStart = new Date(d.getFullYear(), 0, 1);
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
};

// Vérifier si l'utilisateur a accès à une rubrique
const hasAccess = (user, rubrique) => {
    if (!user) return false;
    if (user.type_utilisateur === 'Super admin') return true;
    
    const accessMap = {
        'risques': user.acces_risque,
        'activites': user.acces_activite,
        'indicateurs': user.acces_indicateur,
        'tableau-bord': user.acces_tb,
        'performances': user.acces_perform,
        'administration': user.acces_admin
    };
    
    return accessMap[rubrique] === 'Oui';
};

// Vérifier si l'utilisateur peut modifier
const canEdit = (user, targetUser = null) => {
    if (!user) return false;
    if (user.type_utilisateur === 'Super admin') return true;
    if (user.type_utilisateur === 'Admin') {
        if (targetUser) {
            return !['Super admin', 'Super manager'].includes(targetUser.type_utilisateur);
        }
        return true;
    }
    return false;
};

// Filtrer les données selon la structure de l'utilisateur
const filterByUserStructure = (data, user, field = 'code_structure') => {
    if (!user || ['Super admin', 'Admin', 'Super manager'].includes(user.type_utilisateur)) {
        return data;
    }
    return data.filter(item => item[field] === user.structure);
};

// Export Excel (simulation)
const exportToExcel = (data, filename, columns) => {
    // En production, utiliser une librairie comme SheetJS
    const headers = columns.map(c => c.label).join('\t');
    const rows = data.map(row => 
        columns.map(c => row[c.key] || '').join('\t')
    ).join('\n');
    
    const content = headers + '\n' + rows;
    const blob = new Blob([content], { type: 'text/tab-separated-values;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${getToday()}.xls`;
    link.click();
};

// Simulation d'envoi d'email
const sendEmail = (to, subject, body) => {
    console.log(`📧 Email envoyé à: ${to}`);
    console.log(`   Sujet: ${subject}`);
    console.log(`   Corps: ${body.substring(0, 100)}...`);
    
    // En production, appeler l'API Brevo
    alert(`📧 Email envoyé à: ${to}\nSujet: ${subject}\n\n(En production, cet email serait envoyé via Brevo)`);
    return true;
};

// Générer un code de vérification
const generateVerificationCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Mois en français
const MOIS_FR = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 
                 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

// Années disponibles
const getYearRange = (startYear = 2023, endYear = 2050) => {
    const years = [];
    for (let y = startYear; y <= endYear; y++) {
        years.push(y);
    }
    return years;
};
