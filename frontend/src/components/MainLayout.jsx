import React, { useState } from 'react';
import { Layout, Menu, Button, ConfigProvider, theme } from 'antd';
import {
  DashboardOutlined,
  SettingOutlined,
  FileTextOutlined,
  NotificationOutlined,
  LogoutOutlined,
  TranslationOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  SendOutlined,
  UserOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import frFR from 'antd/locale/fr_FR';
import arEG from 'antd/locale/ar_EG';
import translations from '../i18n/translations';

const { Header, Sider, Content } = Layout;
const { defaultAlgorithm, darkAlgorithm } = theme;

const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [locale, setLocale] = useState(frFR);
  const [direction, setDirection] = useState('ltr');
  const lang = locale === frFR ? 'fr' : 'ar';
  const t = (key) => translations[lang][key] || key;

  const [isDarkMode, setIsDarkMode] = React.useState(
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  React.useEffect(() => {
    const matcher = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setIsDarkMode(e.matches);
    matcher.addEventListener('change', onChange);
    return () => matcher.removeEventListener('change', onChange);
  }, []);
  
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const toggleLanguage = () => {
    if (locale === frFR) {
      setLocale(arEG);
      setDirection('rtl');
    } else {
      setLocale(frFR);
      setDirection('ltr');
    }
  };

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: t('dashboard'),
    },
    {
      key: '/parametrage',
      icon: <SettingOutlined />,
      label: t('parametrage'),
      children: [
        { key: '/parametrage/evenements', label: t('evenements') },
        { key: '/parametrage/references', label: t('references') },
        { key: '/parametrage/articles', label: t('articles') },
        { key: '/parametrage/codes-iso', label: t('codes_iso') },
        { key: '/parametrage/calendriers', label: t('calendriers') },
        { key: '/parametrage/valeurs', label: t('valeurs') },
        { key: '/parametrage/feries', label: t('feries') },
      ]
    },
    {
      key: '/avis',
      icon: <FileTextOutlined />,
      label: t('avis'),
    },
    {
      key: '/annonces',
      icon: <NotificationOutlined />,
      label: t('annonces'),
    },
    {
      key: '/diffusion',
      icon: <SendOutlined />,
      label: t('diffusion'),
      children: [
        { key: '/diffusion/listes', label: t('listes_diffusion') },
        { key: '/diffusion/destinataires', icon: <UserOutlined />, label: t('destinataires') },
      ]
    },
  ];

  return (
    <ConfigProvider 
      locale={locale} 
      direction={direction}
      theme={{
        algorithm: isDarkMode ? darkAlgorithm : defaultAlgorithm,
        token: {
          colorPrimary: '#aa3bff',
        }
      }}
    >
      <Layout style={{ minHeight: '100vh' }}>
        <Sider trigger={null} collapsible collapsed={collapsed} theme="dark">
          <div style={{ height: 64, margin: 16, background: 'rgba(255, 255, 255, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
            {!collapsed ? 'Neno Manager' : 'NM'}
          </div>
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[location.pathname]}
            defaultOpenKeys={['/parametrage']}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
          />
        </Sider>
        <Layout>
          <Header style={{ background: 'var(--header-bg)', padding: '0 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{ fontSize: '16px', width: 64, height: 64 }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Button icon={<TranslationOutlined />} onClick={toggleLanguage}>
                {direction === 'ltr' ? 'AR' : 'FR'}
              </Button>
              <span>{user?.name} ({user?.role})</span>
              <Button type="text" icon={<LogoutOutlined />} onClick={() => { logout(); navigate('/login'); }}>
                {t('logout')}
              </Button>
            </div>
          </Header>
          <Content style={{ margin: '24px 16px', padding: 24, background: 'var(--content-bg)', borderRadius: 8, minHeight: 280, direction: direction }}>
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
};

export default MainLayout;
