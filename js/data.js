// GIRAS - Gestion des données

const STORAGE_KEY = 'giras_data';

// Données initiales
const getInitialData = () => {
    const today = getToday();
    
    return {
        structures: [{
            code_structure: 'DERS',
            libelle_structure: 'Direction des Etudes, des Risques et des Statistiques',
            statut: 'Actif',
            createur: 'fousseni.ouattara@ipscnam.ci',
            date_creation: today,
            modificateur: '',
            date_modification: ''
        }],
        processus: [
            {
                code_processus: 'P001',
                libelle_processus: 'Gestion des assurés',
                statut: 'Actif',
                createur: 'fousseni.ouattara@ipscnam.ci',
                date_creation: today,
                modificateur: '',
                date_modification: ''
            },
            {
                code_processus: 'P002',
                libelle_processus: 'Gestion des prestations',
                statut: 'Actif',
                createur: 'fousseni.ouattara@ipscnam.ci',
                date_creation: today,
                modificateur: '',
                date_modification: ''
            },
            {
                code_processus: 'P003',
                libelle_processus: 'Gestion financière',
                statut: 'Actif',
                createur: 'fousseni.ouattara@ipscnam.ci',
                date_creation: today,
                modificateur: '',
                date_modification: ''
            }
        ],
        users: [{
            username: 'fousseni.ouattara@ipscnam.ci',
            password: hashPassword('Admin'),
            nom: 'OUATTARA',
            prenoms: 'OUANLO FOUSSENI',
            structure: 'DERS',
            type_utilisateur: 'Super admin',
            superieur_existe: 'Non',
            superieur: '',
            poste: 'Chef de Service Statistiques et Développement',
            acces_risque: 'Oui',
            acces_activite: 'Oui',
            acces_indicateur: 'Oui',
            acces_tb: 'Oui',
            acces_perform: 'Oui',
            acces_admin: 'Oui',
            statut: 'Actif',
            createur: 'fousseni.ouattara@ipscnam.ci',
            date_creation: today,
            modificateur: '',
            date_modification: ''
        }],
        categories: [
            {
                code_categorie: '1',
                libelle_categorie: 'Risques opérationnels',
                statut: 'Actif',
                createur: 'fousseni.ouattara@ipscnam.ci',
                date_creation: today,
                modificateur: '',
                date_modification: ''
            },
            {
                code_categorie: '2',
                libelle_categorie: 'Risques financiers',
                statut: 'Actif',
                createur: 'fousseni.ouattara@ipscnam.ci',
                date_creation: today,
                modificateur: '',
                date_modification: ''
            },
            {
                code_categorie: '3',
                libelle_categorie: 'Risques stratégiques',
                statut: 'Actif',
                createur: 'fousseni.ouattara@ipscnam.ci',
                date_creation: today,
                modificateur: '',
                date_modification: ''
            },
            {
                code_categorie: '4',
                libelle_categorie: 'Risques de conformité',
                statut: 'Actif',
                createur: 'fousseni.ouattara@ipscnam.ci',
                date_creation: today,
                modificateur: '',
                date_modification: ''
            }
        ],
        risques: [],
        actions_risque: [],
        groupe_actions: [{
            code_groupe: 'Risque',
            libelle_groupe: 'Plan de maîtrise des risques',
            commentaire: 'Groupe par défaut pour les actions liées aux risques',
            gestionnaire: 'fousseni.ouattara@ipscnam.ci',
            statut: 'Actif',
            createur: 'fousseni.ouattara@ipscnam.ci',
            date_creation: today,
            modificateur: '',
            date_modification: '',
            isDefault: true
        }],
        membres_groupe: [{
            id_membre: 1,
            code_groupe: 'Risque',
            membre: 'fousseni.ouattara@ipscnam.ci',
            createur: 'fousseni.ouattara@ipscnam.ci',
            date_creation: today
        }],
        actions: [],
        action_occurrences: [],
        taches: [],
        groupe_indicateurs: [{
            code_groupe: 'Risque',
            libelle_groupe: 'Indicateurs des risques',
            commentaire: 'Groupe par défaut pour les indicateurs liés aux risques',
            gestionnaire: 'fousseni.ouattara@ipscnam.ci',
            statut: 'Actif',
            createur: 'fousseni.ouattara@ipscnam.ci',
            date_creation: today,
            modificateur: '',
            date_modification: '',
            isDefault: true
        }],
        indicateurs: [],
        indicateur_occurrences: [],
        infos_flash: [{
            code_info: '1',
            info: 'Bienvenue sur GIRAS - Plateforme de Gestion Intégrée des Risques et des Activités Stratégiques de la CNAM',
            date_debut: today,
            date_fin: '2025-12-31',
            statut: 'Actif',
            createur: 'fousseni.ouattara@ipscnam.ci',
            date_creation: today
        }],
        periode_ouverte: {
            annee: new Date().getFullYear(),
            semestre: '',
            trimestre: 'Trimestre ' + Math.ceil((new Date().getMonth() + 1) / 3),
            mois: ''
        },
        logs: [],
        evaluations_risques: []
    };
};

// Charger les données depuis localStorage
const loadData = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        try {
            const data = JSON.parse(saved);
            // S'assurer que toutes les propriétés existent
            const initial = getInitialData();
            return { ...initial, ...data };
        } catch (e) {
            console.error('Erreur de chargement des données:', e);
            return getInitialData();
        }
    }
    return getInitialData();
};

// Sauvegarder les données dans localStorage
const saveData = (data) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
    } catch (e) {
        console.error('Erreur de sauvegarde:', e);
        return false;
    }
};

// Ajouter un log
const addLog = (data, action, details, user) => {
    const log = {
        id: generateId(),
        timestamp: new Date().toISOString(),
        action,
        details,
        user: user?.username || 'system'
    };
    data.logs = [log, ...(data.logs || []).slice(0, 999)];
    return data;
};

// Réinitialiser les données
const resetData = () => {
    const initial = getInitialData();
    saveData(initial);
    return initial;
};
