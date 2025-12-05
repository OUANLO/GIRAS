// GIRAS - Application principale

// ==================== PAGE GESTION DES RISQUES ====================
const RisquesPage = ({ user, data, setData }) => {
    const [activeSection, setActiveSection] = useState('identification');
    const isAdminOrSuper = ['Super admin', 'Admin'].includes(user.type_utilisateur);
    
    const sidebarItems = [
        { id: 'identification', label: 'Identification', icon: React.createElement(Icons.List) },
        { id: 'analyse', label: 'Analyse', icon: React.createElement(Icons.Search) },
        { id: 'evaluation', label: 'Évaluation', icon: React.createElement(Icons.Chart) },
        { id: 'cartographie', label: 'Cartographie', icon: React.createElement(Icons.Map) },
        { id: 'plan-maitrise', label: 'Plan de maîtrise', icon: React.createElement(Icons.Activity) },
        { id: 'synthese', label: 'Synthèse', icon: React.createElement(Icons.Dashboard) },
        { id: 'gestion', label: 'Gestion', icon: React.createElement(Icons.Cog), disabled: !isAdminOrSuper }
    ];

    const renderContent = () => {
        switch(activeSection) {
            case 'identification': return React.createElement(RisquesIdentification, { user, data, setData });
            case 'analyse': return React.createElement(RisquesAnalyse, { user, data, setData });
            case 'evaluation': return React.createElement(RisquesEvaluation, { user, data });
            case 'cartographie': return React.createElement(RisquesCartographie, { user, data });
            case 'plan-maitrise': return React.createElement(RisquesPlanMaitrise, { user, data, setData });
            case 'synthese': return React.createElement(RisquesSynthese, { user, data });
            case 'gestion': return isAdminOrSuper ? React.createElement(RisquesGestion, { user, data, setData }) : null;
            default: return null;
        }
    };

    return React.createElement('div', { className: 'flex gap-6 p-6' },
        React.createElement(Sidebar, { items: sidebarItems, activeItem: activeSection, setActiveItem: setActiveSection }),
        React.createElement('div', { className: 'flex-1 min-w-0' }, renderContent())
    );
};

// Analyse des risques
const RisquesAnalyse = ({ user, data, setData }) => {
    const [filters, setFilters] = useState({ annee: new Date().getFullYear().toString(), trimestre: Math.ceil((new Date().getMonth() + 1) / 3).toString() });
    const filteredData = filterByUserStructure(data.risques, user).filter(r => r.statut === 'Actif');

    return React.createElement('div', { className: 'space-y-4' },
        React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Analyse des risques'),
        React.createElement(FilterBar, null,
            React.createElement(SelectFilter, { value: filters.annee, onChange: (v) => setFilters({...filters, annee: v}),
                options: getYearRange().map(y => ({ value: y.toString(), label: y.toString() })), placeholder: 'Année' }),
            React.createElement(SelectFilter, { value: filters.trimestre, onChange: (v) => setFilters({...filters, trimestre: v}),
                options: [{value:'1',label:'T1'},{value:'2',label:'T2'},{value:'3',label:'T3'},{value:'4',label:'T4'}], placeholder: 'Trimestre' })
        ),
        React.createElement('div', { className: 'bg-white rounded-xl shadow p-6 text-center text-gray-500' },
            filteredData.length > 0 ?
                React.createElement('p', null, filteredData.length, ' risque(s) actif(s) à analyser pour ', filters.annee, ' T', filters.trimestre) :
                React.createElement('p', null, 'Aucun risque à analyser. Créez des risques dans la section Identification.')
        )
    );
};

// Évaluation des risques
const RisquesEvaluation = ({ user, data }) => {
    const filteredData = filterByUserStructure(data.risques, user).filter(r => r.statut === 'Actif');
    
    return React.createElement('div', { className: 'space-y-4' },
        React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Évaluation des risques'),
        React.createElement('div', { className: 'bg-white rounded-xl shadow overflow-hidden' },
            React.createElement('div', { className: 'table-container' },
                React.createElement('table', { className: 'w-full' },
                    React.createElement('thead', { className: 'bg-gradient-to-r from-cnam-blue to-cnam-blue-dark text-white' },
                        React.createElement('tr', null,
                            ['Code', 'Libellé', 'Impact', 'Prob.', 'Eff.Ctrl', 'Criticité', 'Niveau'].map((h,i) =>
                                React.createElement('th', { key: i, className: i > 1 ? 'text-center' : 'text-left' }, h)
                            )
                        )
                    ),
                    React.createElement('tbody', { className: 'divide-y' },
                        filteredData.length === 0 ?
                            React.createElement('tr', null, React.createElement('td', { colSpan: 7, className: 'text-center py-8 text-gray-500' }, 'Aucun risque')) :
                            filteredData.map(r => {
                                const prob = 2;
                                const crit = parseInt(r.impact) * prob * parseInt(r.efficacite_contr);
                                const level = getCriticityLevel(crit);
                                return React.createElement('tr', { key: r.code_risque, className: 'hover:bg-gray-50' },
                                    React.createElement('td', { className: 'font-mono text-cnam-blue' }, r.code_risque),
                                    React.createElement('td', null, r.libelle_risque),
                                    React.createElement('td', { className: 'text-center' }, r.impact),
                                    React.createElement('td', { className: 'text-center' }, prob),
                                    React.createElement('td', { className: 'text-center' }, r.efficacite_contr),
                                    React.createElement('td', { className: 'text-center' },
                                        React.createElement('span', { className: `px-3 py-1 rounded-full font-bold ${level.color} ${level.textColor}` }, crit)
                                    ),
                                    React.createElement('td', null, level.level)
                                );
                            })
                    )
                )
            )
        )
    );
};

// Cartographie des risques
const RisquesCartographie = ({ user, data }) => {
    const filteredData = filterByUserStructure(data.risques, user).filter(r => r.statut === 'Actif');
    
    const getMatrixColor = (impact, prob) => {
        const score = impact * prob;
        if (score <= 2) return 'bg-risk-low';
        if (score <= 6) return 'bg-risk-moderate';
        if (score <= 12) return 'bg-risk-significant';
        return 'bg-risk-critical';
    };

    return React.createElement('div', { className: 'space-y-6' },
        React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Cartographie des risques'),
        React.createElement('div', { className: 'bg-white rounded-xl p-6 shadow' },
            React.createElement('div', { className: 'flex items-start gap-4' },
                React.createElement('div', { className: 'flex flex-col justify-center h-80' },
                    React.createElement('span', { className: 'text-sm font-medium text-gray-600 transform -rotate-90 whitespace-nowrap' }, 'PROBABILITÉ')
                ),
                React.createElement('div', { className: 'flex-1' },
                    React.createElement('div', { className: 'grid grid-cols-5 gap-1' },
                        React.createElement('div'),
                        [1,2,3,4].map(i => React.createElement('div', { key: i, className: 'text-center text-sm font-medium text-gray-600 py-2' }, i)),
                        [4,3,2,1].map(prob => React.createElement(React.Fragment, { key: prob },
                            React.createElement('div', { className: 'flex items-center justify-center text-sm font-medium text-gray-600' }, prob),
                            [1,2,3,4].map(impact => {
                                const risksHere = filteredData.filter(r => parseInt(r.impact) === impact);
                                return React.createElement('div', {
                                    key: `${prob}-${impact}`,
                                    className: `${getMatrixColor(impact, prob)} rounded-lg p-2 min-h-[70px] flex flex-wrap gap-1 content-start`
                                },
                                    risksHere.slice(0, 8).map(r =>
                                        React.createElement('span', { key: r.code_risque, className: 'risk-cell-code', title: r.libelle_risque }, r.code_risque)
                                    ),
                                    risksHere.length > 8 && React.createElement('span', { className: 'text-white text-xs' }, '+', risksHere.length - 8)
                                );
                            })
                        ))
                    ),
                    React.createElement('div', { className: 'text-center text-sm font-medium text-gray-600 mt-2' }, 'IMPACT')
                )
            ),
            React.createElement('div', { className: 'flex justify-center gap-4 mt-6' },
                [{color:'bg-risk-low',label:'Faible (1-9)'},{color:'bg-risk-moderate',label:'Modéré (10-18)'},
                 {color:'bg-risk-significant',label:'Significatif (19-36)'},{color:'bg-risk-critical',label:'Critique (37-64)'}].map(l =>
                    React.createElement('div', { key: l.label, className: 'flex items-center gap-2' },
                        React.createElement('div', { className: `w-4 h-4 ${l.color} rounded` }),
                        React.createElement('span', { className: 'text-sm text-gray-600' }, l.label)
                    )
                )
            )
        )
    );
};

// Plan de maîtrise des risques
const RisquesPlanMaitrise = ({ user, data, setData }) => {
    const groupeRisque = data.groupe_actions.find(g => g.code_groupe === 'Risque');
    const actionsRisque = data.actions.filter(a => a.code_groupe === 'Risque');

    return React.createElement('div', { className: 'space-y-4' },
        React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Plan de maîtrise des risques'),
        React.createElement('div', { className: 'bg-white rounded-xl shadow p-6' },
            React.createElement('p', { className: 'text-gray-600 mb-4' },
                'Les actions de ce plan sont liées au groupe "', groupeRisque?.libelle_groupe, '".'
            ),
            actionsRisque.length === 0 ?
                React.createElement('p', { className: 'text-center text-gray-500 py-8' }, 'Aucune action de maîtrise. Créez des actions dans le module "Suivi des activités".') :
                React.createElement(DataTable, {
                    columns: [
                        { key: 'code_action', label: 'Code' },
                        { key: 'libelle_action', label: 'Libellé' },
                        { key: 'date_debut', label: 'Début', render: r => formatDate(r.date_debut) },
                        { key: 'date_fin', label: 'Fin', render: r => formatDate(r.date_fin) },
                        { key: 'responsable', label: 'Responsable' }
                    ],
                    data: actionsRisque,
                    emptyMessage: 'Aucune action'
                })
        )
    );
};

// Synthèse des risques
const RisquesSynthese = ({ user, data }) => {
    const filteredData = filterByUserStructure(data.risques, user).filter(r => r.statut === 'Actif');
    const totalRisques = filteredData.length;
    
    const critiques = filteredData.filter(r => parseInt(r.impact) * 2 * parseInt(r.efficacite_contr) >= 37).length;
    const significatifs = filteredData.filter(r => { const s = parseInt(r.impact) * 2 * parseInt(r.efficacite_contr); return s >= 19 && s < 37; }).length;
    const moderes = filteredData.filter(r => { const s = parseInt(r.impact) * 2 * parseInt(r.efficacite_contr); return s >= 10 && s < 19; }).length;
    const faibles = filteredData.filter(r => parseInt(r.impact) * 2 * parseInt(r.efficacite_contr) < 10).length;

    return React.createElement('div', { className: 'space-y-6' },
        React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Synthèse des risques'),
        React.createElement('div', { className: 'grid grid-cols-2 md:grid-cols-4 gap-4' },
            React.createElement(StatCard, { title: 'Total risques', value: totalRisques, icon: React.createElement(Icons.Risk), color: 'blue' }),
            React.createElement(StatCard, { title: 'Critiques', value: critiques, icon: React.createElement(Icons.Warning), color: 'red' }),
            React.createElement(StatCard, { title: 'Significatifs', value: significatifs, icon: React.createElement(Icons.Warning), color: 'orange' }),
            React.createElement(StatCard, { title: 'Modérés/Faibles', value: moderes + faibles, icon: React.createElement(Icons.Check), color: 'green' })
        ),
        React.createElement('div', { className: 'bg-white rounded-xl p-6 shadow' },
            React.createElement('h3', { className: 'font-semibold text-giras-navy mb-4' }, 'Répartition par niveau de criticité'),
            React.createElement('div', { className: 'space-y-3' },
                [{label:'Critiques (37-64)',value:critiques,color:'red'},{label:'Significatifs (19-36)',value:significatifs,color:'orange'},
                 {label:'Modérés (10-18)',value:moderes,color:'yellow'},{label:'Faibles (1-9)',value:faibles,color:'green'}].map(item =>
                    React.createElement(ProgressBar, { key: item.label, label: item.label, value: item.value, max: totalRisques || 1, color: item.color })
                )
            )
        )
    );
};

// Gestion des risques (Admin/Super Admin)
const RisquesGestion = ({ user, data, setData }) => {
    const [showProcessusModal, setShowProcessusModal] = useState(false);
    const [showCategorieModal, setShowCategorieModal] = useState(false);
    const [editingProcessus, setEditingProcessus] = useState(null);
    const [editingCategorie, setEditingCategorie] = useState(null);
    const [processusForm, setProcessusForm] = useState({ code_processus: '', libelle_processus: '', statut: 'Actif' });
    const [categorieForm, setCategorieForm] = useState({ libelle_categorie: '', statut: 'Actif' });
    const [periodeOuverte, setPeriodeOuverte] = useState(data.periode_ouverte || { annee: new Date().getFullYear(), trimestre: 'Trimestre 1' });

    const handleSaveProcessus = () => {
        const today = getToday();
        let newData = { ...data };
        if (editingProcessus) {
            newData.processus = data.processus.map(p => p.code_processus === editingProcessus.code_processus 
                ? { ...processusForm, modificateur: user.username, date_modification: today } : p);
        } else {
            newData.processus = [...data.processus, { ...processusForm, createur: user.username, date_creation: today }];
        }
        setData(newData);
        saveData(newData);
        setShowProcessusModal(false);
        setEditingProcessus(null);
        setProcessusForm({ code_processus: '', libelle_processus: '', statut: 'Actif' });
    };

    const handleSaveCategorie = () => {
        const today = getToday();
        let newData = { ...data };
        if (editingCategorie) {
            newData.categories = data.categories.map(c => c.code_categorie === editingCategorie.code_categorie 
                ? { ...categorieForm, code_categorie: editingCategorie.code_categorie, modificateur: user.username, date_modification: today } : c);
        } else {
            newData.categories = [...data.categories, { ...categorieForm, code_categorie: (data.categories.length + 1).toString(), createur: user.username, date_creation: today }];
        }
        setData(newData);
        saveData(newData);
        setShowCategorieModal(false);
        setEditingCategorie(null);
        setCategorieForm({ libelle_categorie: '', statut: 'Actif' });
    };

    const handleSavePeriode = () => {
        const newData = { ...data, periode_ouverte: periodeOuverte };
        setData(newData);
        saveData(newData);
        alert('Période ouverte enregistrée!');
    };

    return React.createElement('div', { className: 'space-y-6' },
        React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Gestion'),
        
        // Période ouverte
        React.createElement('div', { className: 'bg-white rounded-xl p-6 shadow' },
            React.createElement('h3', { className: 'font-semibold text-giras-navy mb-4' }, 'Ouverture des périodes d\'évaluation'),
            React.createElement('div', { className: 'flex gap-4 items-end flex-wrap' },
                React.createElement(FormField, { label: 'Année' },
                    React.createElement(Select, { value: periodeOuverte.annee, onChange: (v) => setPeriodeOuverte({...periodeOuverte, annee: v}),
                        options: getYearRange().map(y => ({ value: y, label: y })), placeholder: 'Année' })
                ),
                React.createElement(FormField, { label: 'Trimestre' },
                    React.createElement(Select, { value: periodeOuverte.trimestre, onChange: (v) => setPeriodeOuverte({...periodeOuverte, trimestre: v}),
                        options: ['Trimestre 1','Trimestre 2','Trimestre 3','Trimestre 4'].map(t => ({ value: t, label: t })), placeholder: 'Trimestre' })
                ),
                React.createElement(Button, { onClick: handleSavePeriode }, React.createElement(Icons.Save), ' Enregistrer')
            )
        ),
        
        // Processus
        React.createElement('div', { className: 'bg-white rounded-xl p-6 shadow' },
            React.createElement('div', { className: 'flex justify-between items-center mb-4' },
                React.createElement('h3', { className: 'font-semibold text-giras-navy' }, 'Processus'),
                React.createElement(Button, { size: 'sm', onClick: () => setShowProcessusModal(true) }, React.createElement(Icons.Plus), ' Ajouter')
            ),
            React.createElement(DataTable, {
                columns: [
                    { key: 'code_processus', label: 'Code' },
                    { key: 'libelle_processus', label: 'Libellé' },
                    { key: 'statut', label: 'Statut', render: (r) => React.createElement(Badge, { color: r.statut === 'Actif' ? 'green' : 'red' }, r.statut) }
                ],
                data: data.processus,
                actions: (row) => React.createElement(ActionButton, { icon: React.createElement(Icons.Edit), onClick: () => { setEditingProcessus(row); setProcessusForm(row); setShowProcessusModal(true); } })
            })
        ),
        
        // Catégories
        React.createElement('div', { className: 'bg-white rounded-xl p-6 shadow' },
            React.createElement('div', { className: 'flex justify-between items-center mb-4' },
                React.createElement('h3', { className: 'font-semibold text-giras-navy' }, 'Catégories de risques'),
                React.createElement(Button, { size: 'sm', onClick: () => setShowCategorieModal(true) }, React.createElement(Icons.Plus), ' Ajouter')
            ),
            React.createElement(DataTable, {
                columns: [
                    { key: 'code_categorie', label: 'Code' },
                    { key: 'libelle_categorie', label: 'Libellé' },
                    { key: 'statut', label: 'Statut', render: (r) => React.createElement(Badge, { color: r.statut === 'Actif' ? 'green' : 'red' }, r.statut) }
                ],
                data: data.categories,
                actions: (row) => React.createElement(ActionButton, { icon: React.createElement(Icons.Edit), onClick: () => { setEditingCategorie(row); setCategorieForm(row); setShowCategorieModal(true); } })
            })
        ),

        // Modals
        React.createElement(Modal, { isOpen: showProcessusModal, onClose: () => { setShowProcessusModal(false); setEditingProcessus(null); }, title: editingProcessus ? 'Modifier processus' : 'Nouveau processus' },
            React.createElement('div', { className: 'space-y-4' },
                React.createElement(FormField, { label: 'Code (4 caractères)', required: true },
                    React.createElement(Input, { value: processusForm.code_processus, onChange: (v) => setProcessusForm({...processusForm, code_processus: v.substring(0,4).toUpperCase()}), maxLength: 4, disabled: !!editingProcessus })
                ),
                React.createElement(FormField, { label: 'Libellé', required: true },
                    React.createElement(Input, { value: processusForm.libelle_processus, onChange: (v) => setProcessusForm({...processusForm, libelle_processus: v}) })
                ),
                React.createElement(FormField, { label: 'Statut' },
                    React.createElement(Select, { value: processusForm.statut, onChange: (v) => setProcessusForm({...processusForm, statut: v}),
                        options: [{value:'Actif',label:'Actif'},{value:'Inactif',label:'Inactif'}] })
                ),
                React.createElement('div', { className: 'flex justify-end gap-2' },
                    React.createElement(Button, { variant: 'secondary', onClick: () => setShowProcessusModal(false) }, 'Annuler'),
                    React.createElement(Button, { onClick: handleSaveProcessus }, 'Enregistrer')
                )
            )
        ),
        React.createElement(Modal, { isOpen: showCategorieModal, onClose: () => { setShowCategorieModal(false); setEditingCategorie(null); }, title: editingCategorie ? 'Modifier catégorie' : 'Nouvelle catégorie' },
            React.createElement('div', { className: 'space-y-4' },
                React.createElement(FormField, { label: 'Libellé', required: true },
                    React.createElement(Input, { value: categorieForm.libelle_categorie, onChange: (v) => setCategorieForm({...categorieForm, libelle_categorie: v}) })
                ),
                React.createElement(FormField, { label: 'Statut' },
                    React.createElement(Select, { value: categorieForm.statut, onChange: (v) => setCategorieForm({...categorieForm, statut: v}),
                        options: [{value:'Actif',label:'Actif'},{value:'Inactif',label:'Inactif'}] })
                ),
                React.createElement('div', { className: 'flex justify-end gap-2' },
                    React.createElement(Button, { variant: 'secondary', onClick: () => setShowCategorieModal(false) }, 'Annuler'),
                    React.createElement(Button, { onClick: handleSaveCategorie }, 'Enregistrer')
                )
            )
        )
    );
};
: 'Éditer' }),
                !row.isDefault && React.createElement(ActionButton, { icon: React.createElement(Icons.Delete), onClick: () => handleDelete(row), color: 'red', title: 'Supprimer' })
            )
        }),
        React.createElement(Modal, { isOpen: showModal, onClose: closeModal, title: editingItem ? 'Modifier le projet' : 'Nouveau projet' },
            React.createElement('div', { className: 'space-y-4' },
                React.createElement(FormField, { label: 'Code', required: true },
                    React.createElement(Input, { value: form.code_groupe, onChange: (v) => setForm({...form, code_groupe: v.substring(0,6).toUpperCase()}), disabled: !!editingItem })
                ),
                React.createElement(FormField, { label: 'Libellé', required: true },
                    React.createElement(Input, { value: form.libelle_groupe, onChange: (v) => setForm({...form, libelle_groupe: v}) })
                ),
                React.createElement(FormField, { label: 'Gestionnaire', required: true },
                    React.createElement(Select, { value: form.gestionnaire, onChange: (v) => setForm({...form, gestionnaire: v}),
                        options: data.users.filter(u => u.statut === 'Actif').map(u => ({ value: u.username, label: u.prenoms + ' ' + u.nom })) })
                ),
                React.createElement(FormField, { label: 'Commentaire' },
                    React.createElement(TextArea, { value: form.commentaire, onChange: (v) => setForm({...form, commentaire: v}) })
                ),
                React.createElement('div', { className: 'flex justify-end gap-2' },
                    React.createElement(Button, { variant: 'secondary', onClick: closeModal }, 'Annuler'),
                    React.createElement(Button, { onClick: handleSave }, React.createElement(Icons.Save), ' Enregistrer')
                )
            )
        ),
        React.createElement(Modal, { isOpen: showMembresModal, onClose: () => setShowMembresModal(false), title: 'Membres - ' + (selectedGroupe?.libelle_groupe || '') },
            React.createElement('div', null,
                React.createElement('p', { className: 'text-gray-600 mb-4' }, 'Gérez les membres de ce projet ici.'),
                React.createElement(DataTable, {
                    columns: [{ key: 'membre', label: 'Membre' }],
                    data: data.membres_groupe.filter(m => m.code_groupe === selectedGroupe?.code_groupe),
                    emptyMessage: 'Aucun membre'
                })
            )
        )
    );
};

// Actions
const ActivitesActions = ({ user, data, setData }) => {
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [form, setForm] = useState({ code_action: '', libelle_action: '', code_groupe: '', responsable: user.username, date_debut: '', date_fin: '', routine: 'Non', periodicite: '', statut: 'Actif' });

    const filteredData = data.actions;

    const handleSave = () => {
        const today = getToday();
        let newData = { ...data };
        
        if (editingItem) {
            newData.actions = data.actions.map(a => a.code_action === editingItem.code_action ? { ...form, modificateur: user.username, date_modification: today } : a);
        } else {
            newData.actions = [...data.actions, { ...form, code_action: form.code_action || generateCode('A', 6), createur: user.username, date_creation: today }];
        }
        
        setData(newData);
        saveData(newData);
        closeModal();
    };

    const closeModal = () => { setShowModal(false); setEditingItem(null); setForm({ code_action: '', libelle_action: '', code_groupe: '', responsable: user.username, date_debut: '', date_fin: '', routine: 'Non', periodicite: '', statut: 'Actif' }); };

    return React.createElement('div', { className: 'space-y-4' },
        React.createElement('div', { className: 'flex justify-between items-center' },
            React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Actions'),
            React.createElement(Button, { onClick: () => setShowModal(true) }, React.createElement(Icons.Plus), ' Nouvelle action')
        ),
        React.createElement(DataTable, {
            columns: [
                { key: 'code_action', label: 'Code' },
                { key: 'libelle_action', label: 'Libellé' },
                { key: 'code_groupe', label: 'Projet' },
                { key: 'responsable', label: 'Responsable' },
                { key: 'date_debut', label: 'Début', render: r => formatDate(r.date_debut) },
                { key: 'date_fin', label: 'Fin', render: r => formatDate(r.date_fin) },
                { key: 'statut', label: 'Statut', render: (r) => React.createElement(Badge, { color: r.statut === 'Actif' ? 'green' : 'red' }, r.statut) }
            ],
            data: filteredData,
            emptyMessage: 'Aucune action',
            actions: (row) => React.createElement(React.Fragment, null,
                React.createElement(ActionButton, { icon: React.createElement(Icons.Edit), onClick: () => { setEditingItem(row); setForm(row); setShowModal(true); } }),
                React.createElement(ActionButton, { icon: React.createElement(Icons.Delete), onClick: () => {
                    if (window.confirm('Supprimer cette action?')) {
                        let newData = { ...data, actions: data.actions.filter(a => a.code_action !== row.code_action) };
                        setData(newData);
                        saveData(newData);
                    }
                }, color: 'red' })
            )
        }),
        React.createElement(Modal, { isOpen: showModal, onClose: closeModal, title: editingItem ? 'Modifier l\'action' : 'Nouvelle action', size: 'lg' },
            React.createElement('div', { className: 'grid grid-cols-2 gap-4' },
                React.createElement(FormField, { label: 'Code' },
                    React.createElement(Input, { value: form.code_action, onChange: (v) => setForm({...form, code_action: v.substring(0,6).toUpperCase()}), disabled: !!editingItem })
                ),
                React.createElement(FormField, { label: 'Projet', required: true },
                    React.createElement(Select, { value: form.code_groupe, onChange: (v) => setForm({...form, code_groupe: v}),
                        options: data.groupe_actions.filter(g => g.statut === 'Actif').map(g => ({ value: g.code_groupe, label: g.libelle_groupe })), placeholder: 'Sélectionner...' })
                ),
                React.createElement(FormField, { label: 'Libellé', required: true, className: 'col-span-2' },
                    React.createElement(Input, { value: form.libelle_action, onChange: (v) => setForm({...form, libelle_action: v}) })
                ),
                React.createElement(FormField, { label: 'Responsable', required: true },
                    React.createElement(Select, { value: form.responsable, onChange: (v) => setForm({...form, responsable: v}),
                        options: data.users.filter(u => u.statut === 'Actif').map(u => ({ value: u.username, label: u.prenoms + ' ' + u.nom })) })
                ),
                React.createElement(FormField, { label: 'Routine' },
                    React.createElement(Select, { value: form.routine, onChange: (v) => setForm({...form, routine: v}),
                        options: [{value:'Oui',label:'Oui'},{value:'Non',label:'Non'}] })
                ),
                React.createElement(FormField, { label: 'Date début', required: true },
                    React.createElement(Input, { type: 'date', value: form.date_debut, onChange: (v) => setForm({...form, date_debut: v}) })
                ),
                React.createElement(FormField, { label: 'Date fin', required: true },
                    React.createElement(Input, { type: 'date', value: form.date_fin, onChange: (v) => setForm({...form, date_fin: v}) })
                ),
                form.routine === 'Oui' && React.createElement(FormField, { label: 'Périodicité', className: 'col-span-2' },
                    React.createElement(Select, { value: form.periodicite, onChange: (v) => setForm({...form, periodicite: v}),
                        options: ['Hebdomadaire','Mensuelle','Trimestrielle','Semestrielle','Annuelle'].map(p => ({ value: p, label: p })), placeholder: 'Sélectionner...' })
                )
            ),
            React.createElement('div', { className: 'flex justify-end gap-2 mt-6' },
                React.createElement(Button, { variant: 'secondary', onClick: closeModal }, 'Annuler'),
                React.createElement(Button, { onClick: handleSave }, React.createElement(Icons.Save), ' Enregistrer')
            )
        )
    );
};

// Tâches
const ActivitesTaches = ({ user, data, setData }) => {
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ code_tache: '', libelle_tache: '', code_action: '', responsable: user.username, date_debut: '', date_fin: '', tx_avancement: 0 });

    const filteredData = data.taches || [];

    const handleSave = () => {
        const today = getToday();
        let newData = { ...data };
        newData.taches = [...(data.taches || []), { ...form, code_tache: form.code_tache || generateCode('T', 6), createur: user.username, date_creation: today, statut: 'Initial' }];
        setData(newData);
        saveData(newData);
        setShowModal(false);
        setForm({ code_tache: '', libelle_tache: '', code_action: '', responsable: user.username, date_debut: '', date_fin: '', tx_avancement: 0 });
    };

    return React.createElement('div', { className: 'space-y-4' },
        React.createElement('div', { className: 'flex justify-between items-center' },
            React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Tâches'),
            React.createElement(Button, { onClick: () => setShowModal(true) }, React.createElement(Icons.Plus), ' Nouvelle tâche')
        ),
        React.createElement(DataTable, {
            columns: [
                { key: 'code_tache', label: 'Code' },
                { key: 'libelle_tache', label: 'Libellé' },
                { key: 'code_action', label: 'Action' },
                { key: 'responsable', label: 'Responsable' },
                { key: 'tx_avancement', label: 'Avancement', render: r => (r.tx_avancement || 0) + '%' }
            ],
            data: filteredData,
            emptyMessage: 'Aucune tâche'
        }),
        React.createElement(Modal, { isOpen: showModal, onClose: () => setShowModal(false), title: 'Nouvelle tâche' },
            React.createElement('div', { className: 'space-y-4' },
                React.createElement(FormField, { label: 'Action parente', required: true },
                    React.createElement(Select, { value: form.code_action, onChange: (v) => setForm({...form, code_action: v}),
                        options: data.actions.filter(a => a.routine === 'Non').map(a => ({ value: a.code_action, label: a.libelle_action })), placeholder: 'Sélectionner...' })
                ),
                React.createElement(FormField, { label: 'Libellé', required: true },
                    React.createElement(Input, { value: form.libelle_tache, onChange: (v) => setForm({...form, libelle_tache: v}) })
                ),
                React.createElement(FormField, { label: 'Responsable' },
                    React.createElement(Select, { value: form.responsable, onChange: (v) => setForm({...form, responsable: v}),
                        options: data.users.filter(u => u.statut === 'Actif').map(u => ({ value: u.username, label: u.prenoms + ' ' + u.nom })) })
                ),
                React.createElement('div', { className: 'grid grid-cols-2 gap-4' },
                    React.createElement(FormField, { label: 'Date début' },
                        React.createElement(Input, { type: 'date', value: form.date_debut, onChange: (v) => setForm({...form, date_debut: v}) })
                    ),
                    React.createElement(FormField, { label: 'Date fin' },
                        React.createElement(Input, { type: 'date', value: form.date_fin, onChange: (v) => setForm({...form, date_fin: v}) })
                    )
                ),
                React.createElement('div', { className: 'flex justify-end gap-2' },
                    React.createElement(Button, { variant: 'secondary', onClick: () => setShowModal(false) }, 'Annuler'),
                    React.createElement(Button, { onClick: handleSave }, React.createElement(Icons.Save), ' Enregistrer')
                )
            )
        )
    );
};

// ==================== PAGE SUIVI DES INDICATEURS ====================
const IndicateursPage = ({ user, data, setData }) => {
    const [activeSection, setActiveSection] = useState('groupes');
    
    const sidebarItems = [
        { id: 'groupes', label: 'Groupes', icon: React.createElement(Icons.List) },
        { id: 'indicateurs', label: 'Indicateurs', icon: React.createElement(Icons.Chart) }
    ];

    const renderContent = () => {
        switch(activeSection) {
            case 'groupes': return React.createElement(IndicateursGroupes, { user, data, setData });
            case 'indicateurs': return React.createElement(IndicateursListe, { user, data, setData });
            default: return null;
        }
    };

    return React.createElement('div', { className: 'flex gap-6 p-6' },
        React.createElement(Sidebar, { items: sidebarItems, activeItem: activeSection, setActiveItem: setActiveSection }),
        React.createElement('div', { className: 'flex-1 min-w-0' }, renderContent())
    );
};

// Groupes d'indicateurs
const IndicateursGroupes = ({ user, data, setData }) => {
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ code_groupe: '', libelle_groupe: '', commentaire: '', gestionnaire: user.username, statut: 'Actif' });

    const handleSave = () => {
        const today = getToday();
        let newData = { ...data };
        newData.groupe_indicateurs = [...data.groupe_indicateurs, { ...form, code_groupe: form.code_groupe || generateCode('GI', 5), createur: user.username, date_creation: today }];
        setData(newData);
        saveData(newData);
        setShowModal(false);
        setForm({ code_groupe: '', libelle_groupe: '', commentaire: '', gestionnaire: user.username, statut: 'Actif' });
    };

    return React.createElement('div', { className: 'space-y-4' },
        React.createElement('div', { className: 'flex justify-between items-center' },
            React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Groupes d\'indicateurs'),
            React.createElement(Button, { onClick: () => setShowModal(true) }, React.createElement(Icons.Plus), ' Nouveau groupe')
        ),
        React.createElement(DataTable, {
            columns: [
                { key: 'code_groupe', label: 'Code' },
                { key: 'libelle_groupe', label: 'Libellé' },
                { key: 'gestionnaire', label: 'Gestionnaire' },
                { key: 'statut', label: 'Statut', render: (r) => React.createElement(Badge, { color: r.statut === 'Actif' ? 'green' : 'red' }, r.statut) }
            ],
            data: data.groupe_indicateurs.filter(g => !g.isDefault),
            emptyMessage: 'Aucun groupe'
        }),
        React.createElement(Modal, { isOpen: showModal, onClose: () => setShowModal(false), title: 'Nouveau groupe d\'indicateurs' },
            React.createElement('div', { className: 'space-y-4' },
                React.createElement(FormField, { label: 'Code' },
                    React.createElement(Input, { value: form.code_groupe, onChange: (v) => setForm({...form, code_groupe: v.substring(0,5).toUpperCase()}) })
                ),
                React.createElement(FormField, { label: 'Libellé', required: true },
                    React.createElement(Input, { value: form.libelle_groupe, onChange: (v) => setForm({...form, libelle_groupe: v}) })
                ),
                React.createElement(FormField, { label: 'Gestionnaire' },
                    React.createElement(Select, { value: form.gestionnaire, onChange: (v) => setForm({...form, gestionnaire: v}),
                        options: data.users.filter(u => u.statut === 'Actif').map(u => ({ value: u.username, label: u.prenoms + ' ' + u.nom })) })
                ),
                React.createElement('div', { className: 'flex justify-end gap-2' },
                    React.createElement(Button, { variant: 'secondary', onClick: () => setShowModal(false) }, 'Annuler'),
                    React.createElement(Button, { onClick: handleSave }, 'Enregistrer')
                )
            )
        )
    );
};

// Liste des indicateurs
const IndicateursListe = ({ user, data, setData }) => {
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ code_indicateur: '', libelle_indicateur: '', code_groupe: '', type_indicateur: 'Taux', sens: 'Positif', cible: '', routine: 'Non', periodicite: '', date_debut: '', date_fin: '', responsable: user.username });

    const handleSave = () => {
        const today = getToday();
        let newData = { ...data };
        newData.indicateurs = [...data.indicateurs, { ...form, code_indicateur: form.code_indicateur || generateCode('I', 6), createur: user.username, date_creation: today, statut: 'Actif' }];
        setData(newData);
        saveData(newData);
        setShowModal(false);
        setForm({ code_indicateur: '', libelle_indicateur: '', code_groupe: '', type_indicateur: 'Taux', sens: 'Positif', cible: '', routine: 'Non', periodicite: '', date_debut: '', date_fin: '', responsable: user.username });
    };

    return React.createElement('div', { className: 'space-y-4' },
        React.createElement('div', { className: 'flex justify-between items-center' },
            React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Indicateurs'),
            React.createElement(Button, { onClick: () => setShowModal(true) }, React.createElement(Icons.Plus), ' Nouvel indicateur')
        ),
        React.createElement(DataTable, {
            columns: [
                { key: 'code_indicateur', label: 'Code' },
                { key: 'libelle_indicateur', label: 'Libellé' },
                { key: 'code_groupe', label: 'Groupe' },
                { key: 'type_indicateur', label: 'Type' },
                { key: 'cible', label: 'Cible' },
                { key: 'responsable', label: 'Responsable' }
            ],
            data: data.indicateurs,
            emptyMessage: 'Aucun indicateur'
        }),
        React.createElement(Modal, { isOpen: showModal, onClose: () => setShowModal(false), title: 'Nouvel indicateur', size: 'lg' },
            React.createElement('div', { className: 'grid grid-cols-2 gap-4' },
                React.createElement(FormField, { label: 'Code' },
                    React.createElement(Input, { value: form.code_indicateur, onChange: (v) => setForm({...form, code_indicateur: v.substring(0,6).toUpperCase()}) })
                ),
                React.createElement(FormField, { label: 'Groupe', required: true },
                    React.createElement(Select, { value: form.code_groupe, onChange: (v) => setForm({...form, code_groupe: v}),
                        options: data.groupe_indicateurs.filter(g => g.statut === 'Actif').map(g => ({ value: g.code_groupe, label: g.libelle_groupe })), placeholder: 'Sélectionner...' })
                ),
                React.createElement(FormField, { label: 'Libellé', required: true, className: 'col-span-2' },
                    React.createElement(Input, { value: form.libelle_indicateur, onChange: (v) => setForm({...form, libelle_indicateur: v}) })
                ),
                React.createElement(FormField, { label: 'Type' },
                    React.createElement(Select, { value: form.type_indicateur, onChange: (v) => setForm({...form, type_indicateur: v}),
                        options: [{value:'Taux',label:'Taux'},{value:'Nombre',label:'Nombre'}] })
                ),
                React.createElement(FormField, { label: 'Sens' },
                    React.createElement(Select, { value: form.sens, onChange: (v) => setForm({...form, sens: v}),
                        options: [{value:'Positif',label:'Positif'},{value:'Négatif',label:'Négatif'}] })
                ),
                React.createElement(FormField, { label: 'Cible', required: true },
                    React.createElement(Input, { type: 'number', value: form.cible, onChange: (v) => setForm({...form, cible: v}) })
                ),
                React.createElement(FormField, { label: 'Responsable' },
                    React.createElement(Select, { value: form.responsable, onChange: (v) => setForm({...form, responsable: v}),
                        options: data.users.filter(u => u.statut === 'Actif').map(u => ({ value: u.username, label: u.prenoms + ' ' + u.nom })) })
                ),
                React.createElement(FormField, { label: 'Date début' },
                    React.createElement(Input, { type: 'date', value: form.date_debut, onChange: (v) => setForm({...form, date_debut: v}) })
                ),
                React.createElement(FormField, { label: 'Date fin' },
                    React.createElement(Input, { type: 'date', value: form.date_fin, onChange: (v) => setForm({...form, date_fin: v}) })
                )
            ),
            React.createElement('div', { className: 'flex justify-end gap-2 mt-6' },
                React.createElement(Button, { variant: 'secondary', onClick: () => setShowModal(false) }, 'Annuler'),
                React.createElement(Button, { onClick: handleSave }, React.createElement(Icons.Save), ' Enregistrer')
            )
        )
    );
};

// ==================== PAGE SUIVI DES PERFORMANCES ====================
const PerformancesPage = ({ user, data }) => {
    const [filters, setFilters] = useState({ structure: '', dateDebut: '', dateFin: '' });

    const filteredUsers = filterByUserStructure(data.users, user).filter(u => u.statut === 'Actif');

    return React.createElement('div', { className: 'p-6 space-y-4' },
        React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Suivi des performances'),
        React.createElement(FilterBar, null,
            React.createElement(SelectFilter, { value: filters.structure, onChange: (v) => setFilters({...filters, structure: v}),
                options: data.structures.map(s => ({ value: s.code_structure, label: s.libelle_structure })), placeholder: 'Toutes structures' }),
            React.createElement(Input, { type: 'date', value: filters.dateDebut, onChange: (v) => setFilters({...filters, dateDebut: v}), className: 'w-40' }),
            React.createElement(Input, { type: 'date', value: filters.dateFin, onChange: (v) => setFilters({...filters, dateFin: v}), className: 'w-40' })
        ),
        React.createElement('div', { className: 'bg-white rounded-xl shadow overflow-hidden' },
            React.createElement('div', { className: 'table-container' },
                React.createElement('table', { className: 'w-full' },
                    React.createElement('thead', { className: 'bg-gradient-to-r from-cnam-blue to-cnam-blue-dark text-white' },
                        React.createElement('tr', null,
                            ['Utilisateur', 'Structure', 'Tx Réal. Actions', 'Tx Réal. Délai', 'Indic. Renseignés', 'Indic. Délai', 'Atteinte Cible', 'Score'].map(function(h,i) {
                                return React.createElement('th', { key: i, className: i > 1 ? 'text-center' : 'text-left' }, h);
                            })
                        )
                    ),
                    React.createElement('tbody', { className: 'divide-y' },
                        filteredUsers.length === 0 ?
                            React.createElement('tr', null, React.createElement('td', { colSpan: 8, className: 'text-center py-8 text-gray-500' }, 'Aucun utilisateur')) :
                            filteredUsers.map(function(u) {
                                return React.createElement('tr', { key: u.username, className: 'hover:bg-gray-50' },
                                    React.createElement('td', null, u.prenoms + ' ' + u.nom),
                                    React.createElement('td', null, u.structure),
                                    React.createElement('td', { className: 'text-center' }, '-'),
                                    React.createElement('td', { className: 'text-center' }, '-'),
                                    React.createElement('td', { className: 'text-center' }, '-'),
                                    React.createElement('td', { className: 'text-center' }, '-'),
                                    React.createElement('td', { className: 'text-center' }, '-'),
                                    React.createElement('td', { className: 'text-center' }, React.createElement(Badge, { color: 'blue' }, '-'))
                                );
                            })
                    )
                )
            )
        )
    );
};

// ==================== PAGE TABLEAU DE BORD ====================
const TableauBordPage = ({ user, data }) => {
    const [activeSection, setActiveSection] = useState('indicateurs');
    
    const sidebarItems = [
        { id: 'indicateurs', label: 'Indicateurs', icon: React.createElement(Icons.Chart) },
        { id: 'actions', label: 'Actions', icon: React.createElement(Icons.Activity) },
        { id: 'risques', label: 'Risques', icon: React.createElement(Icons.Risk) }
    ];

    const renderContent = () => {
        switch(activeSection) {
            case 'indicateurs': return React.createElement(TBIndicateurs, { user, data });
            case 'actions': return React.createElement(TBActions, { user, data });
            case 'risques': return React.createElement(TBRisques, { user, data });
            default: return null;
        }
    };

    return React.createElement('div', { className: 'flex gap-6 p-6' },
        React.createElement(Sidebar, { items: sidebarItems, activeItem: activeSection, setActiveItem: setActiveSection }),
        React.createElement('div', { className: 'flex-1 min-w-0' }, renderContent())
    );
};

const TBIndicateurs = ({ user, data }) => {
    const totalIndic = data.indicateurs.length;
    return React.createElement('div', { className: 'space-y-6' },
        React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Tableau de bord - Indicateurs'),
        React.createElement('div', { className: 'grid grid-cols-2 md:grid-cols-4 gap-4' },
            React.createElement(StatCard, { title: 'Total indicateurs', value: totalIndic, icon: React.createElement(Icons.Chart), color: 'blue' }),
            React.createElement(StatCard, { title: 'Renseignés', value: 0, icon: React.createElement(Icons.Check), color: 'green' }),
            React.createElement(StatCard, { title: 'En retard', value: 0, icon: React.createElement(Icons.Clock), color: 'orange' }),
            React.createElement(StatCard, { title: 'Cibles atteintes', value: 0, icon: React.createElement(Icons.Performance), color: 'purple' })
        )
    );
};

const TBActions = ({ user, data }) => {
    const totalActions = data.actions.length;
    return React.createElement('div', { className: 'space-y-6' },
        React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Tableau de bord - Actions'),
        React.createElement('div', { className: 'grid grid-cols-2 md:grid-cols-4 gap-4' },
            React.createElement(StatCard, { title: 'Total actions', value: totalActions, icon: React.createElement(Icons.Activity), color: 'blue' }),
            React.createElement(StatCard, { title: 'Terminées', value: 0, icon: React.createElement(Icons.Check), color: 'green' }),
            React.createElement(StatCard, { title: 'En cours', value: totalActions, icon: React.createElement(Icons.Clock), color: 'yellow' }),
            React.createElement(StatCard, { title: 'En retard', value: 0, icon: React.createElement(Icons.Warning), color: 'red' })
        )
    );
};

const TBRisques = ({ user, data }) => {
    const totalRisques = filterByUserStructure(data.risques, user).filter(r => r.statut === 'Actif').length;
    return React.createElement('div', { className: 'space-y-6' },
        React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Tableau de bord - Risques'),
        React.createElement('div', { className: 'grid grid-cols-2 md:grid-cols-4 gap-4' },
            React.createElement(StatCard, { title: 'Total risques', value: totalRisques, icon: React.createElement(Icons.Risk), color: 'blue' }),
            React.createElement(StatCard, { title: 'Critiques', value: 0, icon: React.createElement(Icons.Warning), color: 'red' }),
            React.createElement(StatCard, { title: 'Avec plan', value: 0, icon: React.createElement(Icons.Check), color: 'green' }),
            React.createElement(StatCard, { title: 'En traitement', value: 0, icon: React.createElement(Icons.Clock), color: 'yellow' })
        )
    );
};

// ==================== PAGE ADMINISTRATION ====================
const AdministrationPage = ({ user, data, setData }) => {
    const [activeSection, setActiveSection] = useState('structures');
    
    const sidebarItems = [
        { id: 'structures', label: 'Structures', icon: React.createElement(Icons.Building) },
        { id: 'utilisateurs', label: 'Gestion utilisateurs', icon: React.createElement(Icons.Users) },
        { id: 'infos-flash', label: 'Infos flash', icon: React.createElement(Icons.Broadcast) }
    ];

    const renderContent = () => {
        switch(activeSection) {
            case 'structures': return React.createElement(AdminStructures, { user, data, setData });
            case 'utilisateurs': return React.createElement(AdminUtilisateurs, { user, data, setData });
            case 'infos-flash': return React.createElement(AdminInfosFlash, { user, data, setData });
            default: return null;
        }
    };

    return React.createElement('div', { className: 'flex gap-6 p-6' },
        React.createElement(Sidebar, { items: sidebarItems, activeItem: activeSection, setActiveItem: setActiveSection }),
        React.createElement('div', { className: 'flex-1 min-w-0' }, renderContent())
    );
};

// Structures
const AdminStructures = ({ user, data, setData }) => {
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [form, setForm] = useState({ code_structure: '', libelle_structure: '', statut: 'Actif' });

    const handleSave = () => {
        const today = getToday();
        let newData = { ...data };
        if (editingItem) {
            newData.structures = data.structures.map(s => s.code_structure === editingItem.code_structure 
                ? { ...form, modificateur: user.username, date_modification: today } : s);
        } else {
            newData.structures = [...data.structures, { ...form, createur: user.username, date_creation: today }];
        }
        setData(newData);
        saveData(newData);
        closeModal();
    };

    const closeModal = () => { setShowModal(false); setEditingItem(null); setForm({ code_structure: '', libelle_structure: '', statut: 'Actif' }); };

    return React.createElement('div', { className: 'space-y-4' },
        React.createElement('div', { className: 'flex justify-between items-center' },
            React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Structures'),
            React.createElement(Button, { onClick: () => setShowModal(true) }, React.createElement(Icons.Plus), ' Nouvelle structure')
        ),
        React.createElement(DataTable, {
            columns: [
                { key: 'code_structure', label: 'Code' },
                { key: 'libelle_structure', label: 'Libellé' },
                { key: 'statut', label: 'Statut', render: (r) => React.createElement(Badge, { color: r.statut === 'Actif' ? 'green' : 'red' }, r.statut) }
            ],
            data: data.structures,
            actions: (row) => React.createElement(ActionButton, { icon: React.createElement(Icons.Edit), onClick: () => { setEditingItem(row); setForm(row); setShowModal(true); } })
        }),
        React.createElement(Modal, { isOpen: showModal, onClose: closeModal, title: editingItem ? 'Modifier structure' : 'Nouvelle structure' },
            React.createElement('div', { className: 'space-y-4' },
                React.createElement(FormField, { label: 'Code', required: true },
                    React.createElement(Input, { value: form.code_structure, onChange: (v) => setForm({...form, code_structure: v.toUpperCase()}), disabled: !!editingItem })
                ),
                React.createElement(FormField, { label: 'Libellé', required: true },
                    React.createElement(Input, { value: form.libelle_structure, onChange: (v) => setForm({...form, libelle_structure: v}) })
                ),
                React.createElement(FormField, { label: 'Statut' },
                    React.createElement(Select, { value: form.statut, onChange: (v) => setForm({...form, statut: v}),
                        options: [{value:'Actif',label:'Actif'},{value:'Inactif',label:'Inactif'}] })
                ),
                React.createElement('div', { className: 'flex justify-end gap-2' },
                    React.createElement(Button, { variant: 'secondary', onClick: closeModal }, 'Annuler'),
                    React.createElement(Button, { onClick: handleSave }, 'Enregistrer')
                )
            )
        )
    );
};

// Utilisateurs
const AdminUtilisateurs = ({ user, data, setData }) => {
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [form, setForm] = useState({
        username: '', nom: '', prenoms: '', structure: 'DERS', type_utilisateur: 'User', poste: '',
        superieur_existe: 'Non', superieur: '', acces_risque: 'Non', acces_activite: 'Non',
        acces_indicateur: 'Non', acces_tb: 'Non', acces_perform: 'Non', acces_admin: 'Non', statut: 'Actif'
    });

    const canEditUser = (targetUser) => {
        if (user.type_utilisateur === 'Super admin') return true;
        if (user.type_utilisateur === 'Admin') {
            return !['Super admin', 'Super manager'].includes(targetUser.type_utilisateur);
        }
        return false;
    };

    const handleSave = () => {
        const today = getToday();
        let newData = { ...data };
        if (editingItem) {
            newData.users = data.users.map(u => u.username === editingItem.username 
                ? { ...u, ...form, modificateur: user.username, date_modification: today } : u);
        } else {
            const tempPassword = 'Temp' + Math.random().toString(36).substring(2, 8);
            newData.users = [...data.users, { ...form, password: hashPassword(tempPassword), createur: user.username, date_creation: today }];
            sendEmail(form.username, 'Bienvenue sur GIRAS', 'Votre compte a été créé.\nEmail: ' + form.username + '\nMot de passe temporaire: ' + tempPassword);
        }
        setData(newData);
        saveData(newData);
        closeModal();
    };

    const handleResetPassword = (targetUser) => {
        if (targetUser.type_utilisateur === 'Super admin' && user.type_utilisateur !== 'Super admin') {
            alert('Vous ne pouvez pas réinitialiser le mot de passe du Super Admin.');
            return;
        }
        const newPassword = 'Reset' + Math.random().toString(36).substring(2, 8);
        let newData = { ...data };
        newData.users = data.users.map(u => u.username === targetUser.username ? { ...u, password: hashPassword(newPassword) } : u);
        setData(newData);
        saveData(newData);
        sendEmail(targetUser.username, 'Réinitialisation mot de passe GIRAS', 'Votre nouveau mot de passe: ' + newPassword);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingItem(null);
        setForm({
            username: '', nom: '', prenoms: '', structure: 'DERS', type_utilisateur: 'User', poste: '',
            superieur_existe: 'Non', superieur: '', acces_risque: 'Non', acces_activite: 'Non',
            acces_indicateur: 'Non', acces_tb: 'Non', acces_perform: 'Non', acces_admin: 'Non', statut: 'Actif'
        });
    };

    const typeOptions = user.type_utilisateur === 'Super admin' 
        ? ['Super admin', 'Admin', 'Super manager', 'Manager', 'User']
        : ['Manager', 'User'];

    return React.createElement('div', { className: 'space-y-4' },
        React.createElement('div', { className: 'flex justify-between items-center' },
            React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Gestion des utilisateurs'),
            React.createElement(Button, { onClick: () => setShowModal(true) }, React.createElement(Icons.Plus), ' Nouvel utilisateur')
        ),
        React.createElement(DataTable, {
            columns: [
                { key: 'username', label: 'Email' },
                { key: 'nom', label: 'Nom', render: r => r.prenoms + ' ' + r.nom },
                { key: 'structure', label: 'Structure' },
                { key: 'type_utilisateur', label: 'Type', render: r => React.createElement(Badge, { color: r.type_utilisateur === 'Super admin' ? 'purple' : 'blue' }, r.type_utilisateur) },
                { key: 'statut', label: 'Statut', render: (r) => React.createElement(Badge, { color: r.statut === 'Actif' ? 'green' : 'red' }, r.statut) }
            ],
            data: data.users,
            actions: (row) => canEditUser(row) ? React.createElement(React.Fragment, null,
                React.createElement(ActionButton, { icon: React.createElement(Icons.Edit), onClick: () => { setEditingItem(row); setForm(row); setShowModal(true); } }),
                React.createElement(ActionButton, { icon: React.createElement(Icons.Key), onClick: () => handleResetPassword(row), color: 'orange', title: 'Réinitialiser MDP' })
            ) : null
        }),
        React.createElement(Modal, { isOpen: showModal, onClose: closeModal, title: editingItem ? 'Modifier utilisateur' : 'Nouvel utilisateur', size: 'lg' },
            React.createElement('div', { className: 'grid grid-cols-2 gap-4' },
                React.createElement(FormField, { label: 'Email', required: true },
                    React.createElement(Input, { type: 'email', value: form.username, onChange: (v) => setForm({...form, username: v}), disabled: !!editingItem })
                ),
                React.createElement(FormField, { label: 'Structure', required: true },
                    React.createElement(Select, { value: form.structure, onChange: (v) => setForm({...form, structure: v}),
                        options: data.structures.filter(s => s.statut === 'Actif').map(s => ({ value: s.code_structure, label: s.libelle_structure })) })
                ),
                React.createElement(FormField, { label: 'Nom', required: true },
                    React.createElement(Input, { value: form.nom, onChange: (v) => setForm({...form, nom: v.toUpperCase()}) })
                ),
                React.createElement(FormField, { label: 'Prénoms', required: true },
                    React.createElement(Input, { value: form.prenoms, onChange: (v) => setForm({...form, prenoms: v}) })
                ),
                React.createElement(FormField, { label: 'Type utilisateur' },
                    React.createElement(Select, { value: form.type_utilisateur, onChange: (v) => setForm({...form, type_utilisateur: v}),
                        options: typeOptions.map(t => ({ value: t, label: t })) })
                ),
                React.createElement(FormField, { label: 'Poste' },
                    React.createElement(Input, { value: form.poste, onChange: (v) => setForm({...form, poste: v}) })
                ),
                React.createElement(FormField, { label: 'Statut' },
                    React.createElement(Select, { value: form.statut, onChange: (v) => setForm({...form, statut: v}),
                        options: [{value:'Actif',label:'Actif'},{value:'Inactif',label:'Inactif'}] })
                ),
                React.createElement('div'),
                React.createElement('div', { className: 'col-span-2' },
                    React.createElement('p', { className: 'font-medium text-gray-700 mb-2' }, 'Accès aux rubriques:'),
                    React.createElement('div', { className: 'grid grid-cols-3 gap-2' },
                        [['acces_risque','Risques'],['acces_activite','Activités'],['acces_indicateur','Indicateurs'],
                         ['acces_tb','Tableau de bord'],['acces_perform','Performances'],['acces_admin','Administration']].map(function(item) {
                            var key = item[0], label = item[1];
                            return React.createElement('label', { key: key, className: 'flex items-center gap-2 text-sm' },
                                React.createElement('input', { type: 'checkbox', checked: form[key] === 'Oui',
                                    onChange: function(e) { var newForm = {...form}; newForm[key] = e.target.checked ? 'Oui' : 'Non'; setForm(newForm); } }),
                                label
                            );
                        })
                    )
                )
            ),
            React.createElement('div', { className: 'flex justify-end gap-2 mt-6' },
                React.createElement(Button, { variant: 'secondary', onClick: closeModal }, 'Annuler'),
                React.createElement(Button, { onClick: handleSave }, React.createElement(Icons.Save), ' Enregistrer')
            )
        )
    );
};

// Infos Flash
const AdminInfosFlash = ({ user, data, setData }) => {
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ info: '', date_debut: getToday(), date_fin: '', statut: 'Actif' });

    const handleSave = () => {
        const today = getToday();
        let newData = { ...data };
        newData.infos_flash = [...data.infos_flash, { ...form, code_info: (data.infos_flash.length + 1).toString(), createur: user.username, date_creation: today }];
        setData(newData);
        saveData(newData);
        setShowModal(false);
        setForm({ info: '', date_debut: getToday(), date_fin: '', statut: 'Actif' });
    };

    return React.createElement('div', { className: 'space-y-4' },
        React.createElement('div', { className: 'flex justify-between items-center' },
            React.createElement('h2', { className: 'text-xl font-bold text-giras-navy' }, 'Infos Flash'),
            React.createElement(Button, { onClick: () => setShowModal(true) }, React.createElement(Icons.Plus), ' Nouveau message')
        ),
        React.createElement(DataTable, {
            columns: [
                { key: 'info', label: 'Message', truncate: true },
                { key: 'date_debut', label: 'Début', render: r => formatDate(r.date_debut) },
                { key: 'date_fin', label: 'Fin', render: r => formatDate(r.date_fin) },
                { key: 'statut', label: 'Statut', render: (r) => React.createElement(Badge, { color: r.statut === 'Actif' ? 'green' : 'red' }, r.statut) }
            ],
            data: data.infos_flash,
            actions: (row) => React.createElement(ActionButton, { icon: React.createElement(Icons.Delete), onClick: () => {
                let newData = { ...data, infos_flash: data.infos_flash.filter(i => i.code_info !== row.code_info) };
                setData(newData);
                saveData(newData);
            }, color: 'red' })
        }),
        React.createElement(Modal, { isOpen: showModal, onClose: () => setShowModal(false), title: 'Nouveau message flash' },
            React.createElement('div', { className: 'space-y-4' },
                React.createElement(FormField, { label: 'Message', required: true },
                    React.createElement(TextArea, { value: form.info, onChange: (v) => setForm({...form, info: v}), rows: 3 })
                ),
                React.createElement('div', { className: 'grid grid-cols-2 gap-4' },
                    React.createElement(FormField, { label: 'Date début' },
                        React.createElement(Input, { type: 'date', value: form.date_debut, onChange: (v) => setForm({...form, date_debut: v}) })
                    ),
                    React.createElement(FormField, { label: 'Date fin' },
                        React.createElement(Input, { type: 'date', value: form.date_fin, onChange: (v) => setForm({...form, date_fin: v}) })
                    )
                ),
                React.createElement('div', { className: 'flex justify-end gap-2' },
                    React.createElement(Button, { variant: 'secondary', onClick: () => setShowModal(false) }, 'Annuler'),
                    React.createElement(Button, { onClick: handleSave }, 'Enregistrer')
                )
            )
        )
    );
};

// ==================== APPLICATION PRINCIPALE ====================
const App = () => {
    const [currentUser, setCurrentUser] = useState(null);
    const [data, setData] = useState(loadData());
    const [activeMenu, setActiveMenu] = useState('accueil');

    const handleLogin = (user) => {
        setCurrentUser(user);
        setActiveMenu('accueil');
    };

    const handleLogout = () => {
        setCurrentUser(null);
        setActiveMenu('accueil');
    };

    const activeFlashMessage = data.infos_flash.find(function(f) {
        const today = getToday();
        return f.statut === 'Actif' && f.date_debut <= today && (!f.date_fin || f.date_fin >= today);
    });

    if (!currentUser) {
        return React.createElement(LoginPage, { onLogin: handleLogin, data: data });
    }

    const renderPage = () => {
        switch(activeMenu) {
            case 'accueil': return React.createElement(AccueilPage, { setActiveMenu: setActiveMenu, user: currentUser, data: data });
            case 'risques': return React.createElement(RisquesPage, { user: currentUser, data: data, setData: setData });
            case 'activites': return React.createElement(ActivitesPage, { user: currentUser, data: data, setData: setData });
            case 'indicateurs': return React.createElement(IndicateursPage, { user: currentUser, data: data, setData: setData });
            case 'performances': return React.createElement(PerformancesPage, { user: currentUser, data: data });
            case 'tableau-bord': return React.createElement(TableauBordPage, { user: currentUser, data: data });
            case 'administration': return React.createElement(AdministrationPage, { user: currentUser, data: data, setData: setData });
            default: return React.createElement(AccueilPage, { setActiveMenu: setActiveMenu, user: currentUser, data: data });
        }
    };

    return React.createElement('div', { className: 'min-h-screen' },
        React.createElement(Header, { user: currentUser, onLogout: handleLogout, flashMessage: activeFlashMessage ? activeFlashMessage.info : null }),
        React.createElement(Navigation, { activeMenu: activeMenu, setActiveMenu: setActiveMenu, user: currentUser }),
        React.createElement('main', { className: 'fade-in' }, renderPage())
    );
};

// Rendu de l'application
ReactDOM.render(React.createElement(App), document.getElementById('root'));
