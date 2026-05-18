'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Bell, Lock, Globe, Moon, LogOut, User, Mail, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AppSidebar } from '@/components/app-sidebar';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useTheme } from 'next-themes';

interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specialization: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [profile, setProfile] = useState<UserProfile>({
    firstName: 'Jean',
    lastName: 'Dupont',
    email: 'jean.dupont@example.com',
    phone: '+33 6 12 34 56 78',
    specialization: 'Médecin Généraliste',
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    medicationReminders: true,
    appointmentReminders: true,
  });

  const [language, setLanguage] = useState('fr');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'privacy' | 'appearance'>('profile');

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (passwordForm.newPassword.length < 8) {
      setPasswordError('Le nouveau mot de passe doit contenir au moins 8 caractères');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Les mots de passe ne correspondent pas');
      return;
    }

    try {
      await api.put('/auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      setPasswordSuccess('Mot de passe modifié avec succès');
      setTimeout(() => {
        setShowPasswordModal(false);
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setPasswordSuccess('');
      }, 2000);
    } catch (err: any) {
      setPasswordError(err.message || 'Erreur lors du changement de mot de passe');
    }
  };

  const handleProfileChange = (field: keyof UserProfile, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleNotificationChange = (field: keyof typeof notificationSettings) => {
    setNotificationSettings(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleLogout = () => {
    // Clear user session/token here
    console.log('[v0] Logging out user...');
    localStorage.removeItem('userToken');
    sessionStorage.clear();
    // Redirect to login page
    router.push('/login');
  };

  // Load settings from localStorage and API on mount
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await api.get('/auth/me');
        if (data) {
          setProfile({
            firstName: data.first_name || '',
            lastName: data.last_name || '',
            email: data.email || '',
            phone: data.phone || '',
            specialization: data.clinic_name || '',
          });
        }
      } catch (err) {
        console.error('Failed to load profile from API', err);
        // Fallback to localStorage if API fails
        const savedProfile = localStorage.getItem('userProfile');
        if (savedProfile) {
          setProfile(JSON.parse(savedProfile));
        }
      }
    };
    loadProfile();

    const savedNotifications = localStorage.getItem('notificationSettings');
    const savedAppSettings = localStorage.getItem('appSettings');

    if (savedNotifications) {
      setNotificationSettings(JSON.parse(savedNotifications));
    }
    if (savedAppSettings) {
      const appSettings = JSON.parse(savedAppSettings);
      setLanguage(appSettings.language);
    }
  }, []);

  const handleSaveProfile = async () => {
    try {
      await api.put('/auth/me', {
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        phone: profile.phone,
        clinicName: profile.specialization,
      });
      localStorage.setItem('userProfile', JSON.stringify(profile));
      window.dispatchEvent(new CustomEvent('profileUpdated', { detail: profile }));
      alert('Profil enregistré avec succès');
    } catch (err) {
      console.error('Failed to save profile', err);
      alert('Erreur lors de la sauvegarde du profil');
    }
  };

  const handleSaveNotifications = () => {
    console.log('[v0] Notifications settings saved:', notificationSettings);
    localStorage.setItem('notificationSettings', JSON.stringify(notificationSettings));
    window.dispatchEvent(new CustomEvent('notificationsUpdated', { detail: notificationSettings }));
    alert('Préférences de notifications enregistrées');
  };

  const handleSaveAppearance = () => {
    console.log('[v0] Appearance settings saved - Theme:', theme, 'Language:', language);
    localStorage.setItem('appSettings', JSON.stringify({ darkMode: theme === 'dark', language }));
    window.dispatchEvent(new CustomEvent('appearanceUpdated', { detail: { darkMode: theme === 'dark', language } }));
    alert('Préférences d\'apparence enregistrées');
  };

  const tabs = [
    { id: 'profile', label: 'Profil', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Sécurité & Confidentialité', icon: Lock },
    { id: 'appearance', label: 'Apparence', icon: Moon },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50 dark:from-slate-900 dark:to-slate-800 transition-colors">
      <AppSidebar />

      {/* Main Content */}
      <main className="ml-20 p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard">
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition">
              <ArrowLeft size={20} className="text-gray-600 dark:text-gray-300" />
            </button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Paramètres</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Tabs Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-4 bg-white dark:bg-slate-800 shadow-sm border-0 space-y-2 sticky top-8">
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition text-left ${activeTab === tab.id
                        ? 'bg-blue-500 text-white'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                      }`}
                  >
                    <Icon size={18} />
                    <span className="text-sm font-medium">{tab.label}</span>
                  </button>
                );
              })}

              {/* Logout Button */}
              <div className="pt-4 border-t border-gray-200 dark:border-slate-700 mt-4">
                <button
                  onClick={() => setShowLogoutConfirm(true)}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition text-left"
                >
                  <LogOut size={18} />
                  <span className="text-sm font-medium">Déconnexion</span>
                </button>
              </div>
            </Card>
          </div>

          {/* Content Area */}
          <div className="lg:col-span-3">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <Card className="p-8 bg-white dark:bg-slate-800 shadow-sm border-0">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Information Personnelle</h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Prénom</label>
                      <Input
                        value={profile.firstName}
                        onChange={(e) => handleProfileChange('firstName', e.target.value)}
                        className="w-full rounded-lg border-gray-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Nom</label>
                      <Input
                        value={profile.lastName}
                        onChange={(e) => handleProfileChange('lastName', e.target.value)}
                        className="w-full rounded-lg border-gray-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Email</label>
                      <div className="flex gap-2 items-center">
                        <Mail size={18} className="text-gray-400 dark:text-gray-500" />
                        <Input
                          type="email"
                          value={profile.email}
                          onChange={(e) => handleProfileChange('email', e.target.value)}
                          className="flex-1 rounded-lg border-gray-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Téléphone</label>
                      <div className="flex gap-2 items-center">
                        <Phone size={18} className="text-gray-400 dark:text-gray-500" />
                        <Input
                          type="tel"
                          value={profile.phone}
                          onChange={(e) => handleProfileChange('phone', e.target.value)}
                          className="flex-1 rounded-lg border-gray-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Spécialisation</label>
                      <Input
                        value={profile.specialization}
                        onChange={(e) => handleProfileChange('specialization', e.target.value)}
                        className="w-full rounded-lg border-gray-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <Button onClick={handleSaveProfile} className="bg-blue-500 hover:bg-blue-600 text-white rounded-lg">
                    Enregistrer les modifications
                  </Button>
                </Card>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <Card className="p-8 bg-white dark:bg-slate-800 shadow-sm border-0">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Notifications</h2>

                  <div className="space-y-4">
                    {[
                      {
                        key: 'emailNotifications',
                        label: 'Notifications par Email',
                        description: 'Recevoir des notifications importantes par email',
                      },
                      {
                        key: 'pushNotifications',
                        label: 'Notifications Push',
                        description: 'Recevoir des alertes push sur votre appareil',
                      },
                      {
                        key: 'medicationReminders',
                        label: 'Rappels de Médicaments',
                        description: 'Être rappelé de prendre vos médicaments à l\'heure',
                      },
                      {
                        key: 'appointmentReminders',
                        label: 'Rappels de Rendez-vous',
                        description: 'Recevoir des rappels de rendez-vous prévus',
                      },
                    ].map(setting => (
                      <label
                        key={setting.key}
                        className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer transition"
                      >
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">{setting.label}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{setting.description}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={
                            notificationSettings[setting.key as keyof typeof notificationSettings]
                          }
                          onChange={() =>
                            handleNotificationChange(
                              setting.key as keyof typeof notificationSettings
                            )
                          }
                          className="w-5 h-5 rounded border-gray-300 dark:border-slate-600 dark:bg-slate-900"
                        />
                      </label>
                    ))}
                  </div>

                  <Button onClick={handleSaveNotifications} className="mt-6 bg-blue-500 hover:bg-blue-600 text-white rounded-lg w-full">
                    Enregistrer les préférences
                  </Button>
                </Card>
              </div>
            )}

            {/* Privacy & Security Tab */}
            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <Card className="p-8 bg-white dark:bg-slate-800 shadow-sm border-0">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Sécurité & Confidentialité</h2>

                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Mot de passe</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">Changez votre mot de passe régulièrement pour sécuriser votre compte.</p>
                      <Button className="bg-blue-500 hover:bg-blue-600 text-white rounded-lg" onClick={() => setShowPasswordModal(true)}>
                        Changer le mot de passe
                      </Button>
                    </div>

                    <div className="border-t border-gray-200 dark:border-slate-700 pt-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Authentification à deux facteurs</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">Activez l&apos;authentification à deux facteurs pour une sécurité supplémentaire.</p>
                      <Button className="border border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 dark:text-white rounded-lg" onClick={() => alert('Configuration 2FA disponible bientôt')}>
                        Configurer 2FA
                      </Button>
                    </div>

                    <div className="border-t border-gray-200 dark:border-slate-700 pt-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Sessions actives</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">Gérez vos sessions actives sur d&apos;autres appareils.</p>
                      <Button className="border border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 dark:text-white rounded-lg" onClick={() => alert('1 session active - Votre appareil actuel')}>
                        Voir les sessions
                      </Button>
                    </div>

                    <div className="border-t border-gray-200 dark:border-slate-700 pt-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Confidentialité des données</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">Vos données personnelles sont protégées selon les normes HIPAA.</p>
                      <div className="flex gap-3">
                        <Button className="border border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 dark:text-white rounded-lg">
                          Politique de Confidentialité
                        </Button>
                        <Button className="border border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 dark:text-white rounded-lg">
                          Conditions d&apos;Utilisation
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {/* Appearance Tab */}
            {activeTab === 'appearance' && (
              <div className="space-y-6">
                <Card className="p-8 bg-white dark:bg-slate-800 shadow-sm border-0">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Apparence</h2>

                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Thème</h3>
                      <div className="flex gap-4">
                        {[
                          { label: 'Clair', value: 'light' },
                          { label: 'Sombre', value: 'dark' },
                        ].map(themeOption => (
                          <button
                            key={themeOption.value}
                            onClick={() => setTheme(themeOption.value)}
                            className={`px-6 py-3 rounded-lg font-medium transition ${theme === themeOption.value
                                ? 'bg-blue-500 text-white'
                                : 'border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:border-gray-400 dark:hover:border-slate-500'
                              }`}
                          >
                            {themeOption.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-gray-200 dark:border-slate-700 pt-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Langue</h3>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="fr">Français</option>
                        <option value="en">English</option>
                      </select>
                    </div>

                    <div className="border-t border-gray-200 dark:border-slate-700 pt-6">
                      <Button onClick={handleSaveAppearance} className="bg-blue-500 hover:bg-blue-600 text-white rounded-lg w-full">
                        Enregistrer les préférences
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="p-8 bg-white max-w-md w-full rounded-[24px] shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 font-fustat">Changer le mot de passe</h2>

            {passwordError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                {passwordError}
              </div>
            )}
            {passwordSuccess && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-600 rounded-lg text-sm">
                {passwordSuccess}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe actuel</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    type="password"
                    required
                    value={passwordForm.currentPassword}
                    onChange={e => setPasswordForm(p => ({ ...p, currentPassword: e.target.value }))}
                    className="pl-10 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    type="password"
                    required
                    minLength={8}
                    value={passwordForm.newPassword}
                    onChange={e => setPasswordForm(p => ({ ...p, newPassword: e.target.value }))}
                    className="pl-10 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer le nouveau mot de passe</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    type="password"
                    required
                    minLength={8}
                    value={passwordForm.confirmPassword}
                    onChange={e => setPasswordForm(p => ({ ...p, confirmPassword: e.target.value }))}
                    className="pl-10 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowPasswordModal(false);
                    setPasswordError('');
                    setPasswordSuccess('');
                    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                  }}
                  className="flex-1"
                >
                  Annuler
                </Button>
                <Button type="submit" className="flex-1 bg-blue-500 hover:bg-blue-600 text-white">
                  Enregistrer
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="p-8 bg-white max-w-md w-full mx-4 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Confirmer la déconnexion</h2>
            <p className="text-gray-600 mb-8">
              Êtes-vous sûr de vouloir vous déconnecter? Vous devrez vous reconnecter pour accéder à votre compte.
            </p>
            <div className="flex gap-4">
              <Button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg"
              >
                Annuler
              </Button>
              <Button
                onClick={handleLogout}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white rounded-lg"
              >
                Déconnexion
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
