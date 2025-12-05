// GIRAS - Pages de l'application

// ==================== PAGE DE CONNEXION ====================
const LoginPage = ({ onLogin, data }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        setTimeout(() => {
            const user = data.users.find(u => 
                u.username.toLowerCase() === email.toLowerCase() && 
                u.password === hashPassword(password) &&
                u.statut === 'Actif'
            );

            if (user) {
                onLogin(user);
            } else {
                setError('Email ou mot de passe incorrect, ou compte désactivé.');
            }
            setLoading(false);
        }, 500);
    };

    return React.createElement('div', { className: 'login-bg flex items-center justify-center p-4' },
        React.createElement('div', { className: 'w-full max-w-md' },
            React.createElement('div', { className: 'bg-white rounded-2xl shadow-2xl p-8' },
                React.createElement('div', { className: 'text-center mb-8' },
                    React.createElement('div', { className: 'flex justify-center items-center gap-4 mb-4' },
                        React.createElement('img', { src: 'img/logo_giras.png', alt: 'GIRAS', className: 'h-16 object-contain' })
                    ),
                    React.createElement('h1', { className: 'text-xl font-bold text-giras-navy font-montserrat' },
                        'Gestion Intégrée des Risques et des Activités Stratégiques'
                    )
                ),
                React.createElement('form', { onSubmit: handleLogin, className: 'space-y-6' },
                    React.createElement('div', null,
                        React.createElement('label', { className: 'block text-sm font-medium text-gray-700 mb-2' },
                            React.createElement(Icons.Mail), ' Email'
                        ),
                        React.createElement('input', {
                            type: 'email',
                            value: email,
                            onChange: (e) => setEmail(e.target.value),
                            className: 'w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cnam-blue',
                            placeholder: 'votre.email@ipscnam.ci',
                            required: true
                        })
                    ),
                    React.createElement('div', null,
                        React.createElement('label', { className: 'block text-sm font-medium text-gray-700 mb-2' },
                            React.createElement(Icons.Key), ' Mot de passe'
                        ),
                        React.createElement('input', {
                            type: 'password',
                            value: password,
                            onChange: (e) => setPassword(e.target.value),
                            className: 'w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cnam-blue',
                            placeholder: '••••••••',
                            required: true
                        })
                    ),
                    error && React.createElement('div', { className: 'bg-red-50 text-red-600 p-3 rounded-lg text-sm' }, error),
                    React.createElement('button', {
                        type: 'submit',
                        disabled: loading,
                        className: 'w-full btn-primary text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2'
                    },
                        loading ? React.createElement(Icons.Spinner) : 'Se connecter'
                    )
                ),
                React.createElement('div', { className: 'mt-6 text-center text-sm text-gray-500' },
                    React.createElement('p', null, 'Pour la démo: ', React.createElement('strong', null, 'fousseni.ouattara@ipscnam.ci')),
                    React.createElement('p', null, 'Mot de passe: ', React.createElement('strong', null, 'Admin'))
                )
            ),
            React.createElement('div', { className: 'text-center mt-6 text-white/70 text-sm' },
                `© ${new Date().getFullYear()} CNAM - Caisse Nationale d'Assurance Maladie`
            )
        )
    );
};

// ==================== ENTÊTE ====================
const Header = ({ user, onLogout, flashMessage }) => {
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '', verificationCode: '' });
    const [sentCode, setSentCode] = useState('');
    const [passwordError, setPasswordError] = useState('');

    const handleSendCode = () => {
        const code = generateVerificationCode();
        setSentCode(code);
        sendEmail(user.username, 'Code de vérification GIRAS', `Votre code de vérification est: ${code}`);
    };

    const handlePasswordChange = () => {
        if (passwordForm.verificationCode !== sentCode) {
            setPasswordError('Code de vérification incorrect');
            return;
        }
        if (passwordForm.newPassword.length < 8) {
            setPasswordError('Le mot de passe doit contenir au moins 8 caractères');
            return;
        }
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError('Les mots de passe ne correspondent pas');
            return;
        }
        alert('Mot de passe modifié avec succès!');
        setShowPasswordModal(false);
        onLogout();
    };

    return React.createElement(React.Fragment, null,
        React.createElement('header', { className: 'bg-white shadow-md sticky top-0 z-40' },
            React.createElement('div', { className: 'flex items-center justify-between px-6 py-3' },
                // Logos
                React.createElement('div', { className: 'flex items-center gap-4' },
                    React.createElement('img', { src: 'img/logo_giras.png', alt: 'GIRAS', className: 'h-12 object-contain' }),
                    React.createElement('div', { className: 'w-px h-10 bg-gray-300' }),
                    React.createElement('img', { src: 'img/logo_cnam.png', alt: 'CNAM', className: 'h-12 object-contain' })
                ),
                // Titre
                React.createElement('h1', { className: 'text-lg font-bold text-giras-navy font-montserrat hidden md:block' },
                    'Gestion Intégrée des Risques et des Activités Stratégiques'
                ),
                // Utilisateur
                React.createElement('div', { className: 'flex items-center gap-4' },
                    React.createElement('button', {
                        onClick: () => setShowPasswordModal(true),
                        className: 'flex items-center gap-2 text-gray-700 hover:text-cnam-blue transition'
                    },
                        React.createElement(Icons.User),
                        React.createElement('span', { className: 'font-medium truncate max-w-[150px]' },
                            `${user.prenoms} ${user.nom}`
                        )
                    ),
                    React.createElement('button', {
                        onClick: onLogout,
                        className: 'p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition',
                        title: 'Déconnexion'
                    }, React.createElement(Icons.Logout))
                )
            ),
            // Message flash
            React.createElement('div', { className: 'bg-gradient-to-r from-cnam-blue to-cnam-blue-dark text-white py-1 overflow-hidden' },
                React.createElement('div', { className: 'flash-message whitespace-nowrap text-sm font-medium text-red-200' },
                    flashMessage || "Bienvenue sur GIRAS - Plateforme de Gestion Intégrée des Risques et des Activités Stratégiques de la CNAM"
                )
            )
        ),
        // Modal changement mot de passe
        React.createElement(Modal, { isOpen: showPasswordModal, onClose: () => setShowPasswordModal(false), title: 'Modifier le mot de passe' },
            React.createElement('div', { className: 'space-y-4' },
                React.createElement(FormField, { label: 'Email' },
                    React.createElement(Input, { value: user.username, disabled: true })
                ),
                React.createElement('div', { className: 'flex gap-2' },
                    React.createElement('div', { className: 'flex-1' },
                        React.createElement(FormField, { label: 'Code de vérification' },
                            React.createElement(Input, {
                                value: passwordForm.verificationCode,
                                onChange: (v) => setPasswordForm({...passwordForm, verificationCode: v}),
                                placeholder: 'Entrez le code'
                            })
                        )
                    ),
                    React.createElement(Button, { onClick: handleSendCode, className: 'mt-6' }, 'Envoyer le code')
                ),
                React.createElement(FormField, { label: 'Nouveau mot de passe' },
                    React.createElement(Input, {
                        type: 'password',
                        value: passwordForm.newPassword,
                        onChange: (v) => setPasswordForm({...passwordForm, newPassword: v}),
                        placeholder: 'Min. 8 caractères'
                    })
                ),
                React.createElement(FormField, { label: 'Confirmer le mot de passe' },
                    React.createElement(Input, {
                        type: 'password',
                        value: passwordForm.confirmPassword,
                        onChange: (v) => setPasswordForm({...passwordForm, confirmPassword: v})
                    })
                ),
                passwordError && React.createElement('div', { className: 'text-red-500 text-sm' }, passwordError),
                React.createElement('div', { className: 'flex gap-2 justify-end' },
                    React.createElement(Button, { variant: 'secondary', onClick: () => setShowPasswordModal(false) }, 'Annuler'),
                    React.createElement(Button, { onClick: handlePasswordChange }, React.createElement(Icons.Save), ' Enregistrer')
                )
            )
        )
    );
};

// ==================== MENU NAVIGATION ====================
const Navigation = ({ activeMenu, setActiveMenu, user }) => {
    const menus = [
        { id: 'accueil', label: 'Accueil', icon: React.createElement(Icons.Home), access: true },
        { id: 'risques', label: 'Gestion des risques', icon: React.createElement(Icons.Risk), access: user.acces_risque === 'Oui' },
        { id: 'activites', label: 'Suivi des activités', icon: React.createElement(Icons.Activity), access: user.acces_activite === 'Oui' },
        { id: 'indicateurs', label: 'Suivi des indicateurs', icon: React.createElement(Icons.Indicator), access: user.acces_indicateur === 'Oui' },
        { id: 'performances', label: 'Suivi des performances', icon: React.createElement(Icons.Performance), access: user.acces_perform === 'Oui' },
        { id: 'tableau-bord', label: 'Tableau de bord', icon: React.createElement(Icons.Dashboard), access: user.acces_tb === 'Oui' },
        { id: 'administration', label: 'Administration', icon: React.createElement(Icons.Admin), access: user.acces_admin === 'Oui' }
    ];

    return React.createElement('nav', { className: 'bg-white border-b sticky top-[88px] z-30' },
        React.createElement('div', { className: 'flex items-center justify-center gap-1 px-4 py-2 overflow-x-auto' },
            menus.map(menu =>
                React.createElement('button', {
                    key: menu.id,
                    onClick: () => menu.access && setActiveMenu(menu.id),
                    className: `menu-item flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition
                        ${activeMenu === menu.id ? 'active bg-cnam-blue-light text-cnam-blue font-semibold' : 'text-gray-600 hover:bg-gray-100'}
                        ${!menu.access ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                    `
                },
                    menu.icon,
                    React.createElement('span', { className: 'text-sm' }, menu.label)
                )
            )
        )
    );
};

// ==================== PAGE D'ACCUEIL ====================
const AccueilPage = ({ setActiveMenu, user, data }) => {
    const buttons = [
        { id: 'risques', label: 'Gestion des risques', icon: React.createElement(Icons.Risk), color: 'from-red-500 to-red-600', access: user.acces_risque === 'Oui' },
        { id: 'activites', label: 'Suivi des activités', icon: React.createElement(Icons.Activity), color: 'from-blue-500 to-blue-600', access: user.acces_activite === 'Oui' },
        { id: 'indicateurs', label: 'Suivi des indicateurs', icon: React.createElement(Icons.Indicator), color: 'from-green-500 to-green-600', access: user.acces_indicateur === 'Oui' },
        { id: 'performances', label: 'Suivi des performances', icon: React.createElement(Icons.Performance), color: 'from-yellow-500 to-yellow-600', access: user.acces_perform === 'Oui' },
        { id: 'tableau-bord', label: 'Tableau de bord', icon: React.createElement(Icons.Dashboard), color: 'from-purple-500 to-purple-600', access: user.acces_tb === 'Oui' },
        { id: 'administration', label: 'Administration', icon: React.createElement(Icons.Admin), color: 'from-gray-500 to-gray-600', access: user.acces_admin === 'Oui' }
    ];

    const risquesEnAttente = data.risques.filter(r => r.statut === 'Actif').length;

    return React.createElement('div', { className: 'p-6' },
        React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto' },
            buttons.map(btn =>
                React.createElement('button', {
                    key: btn.id,
                    onClick: () => btn.access && setActiveMenu(btn.id),
                    disabled: !btn.access,
                    className: `card-hover bg-white rounded-2xl p-8 shadow-lg flex flex-col items-center gap-4 transition
                        ${!btn.access ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                    `
                },
                    React.createElement('div', {
                        className: `w-20 h-20 rounded-2xl bg-gradient-to-br ${btn.color} flex items-center justify-center text-white text-3xl shadow-lg`
                    }, btn.icon),
                    React.createElement('span', { className: 'font-semibold text-giras-navy' }, btn.label)
                )
            )
        ),
        React.createElement('div', {
            className: `max-w-4xl mx-auto mt-8 p-4 rounded-xl ${risquesEnAttente > 0 ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`
        },
            React.createElement('div', { className: 'flex items-center gap-3' },
                risquesEnAttente > 0 ?
                    React.createElement(React.Fragment, null,
                        React.createElement(Icons.Warning),
                        React.createElement('span', { className: 'text-red-700 font-medium' },
                            `${risquesEnAttente} risque(s) en attente de quantification`
                        )
                    ) :
                    React.createElement(React.Fragment, null,
                        React.createElement(Icons.Check),
                        React.createElement('span', { className: 'text-green-700 font-medium' },
                            'Aucun risque en attente de quantification'
                        )
                    )
            )
        )
    );
};
