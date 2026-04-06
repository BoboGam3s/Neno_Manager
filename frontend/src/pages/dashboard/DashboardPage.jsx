import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Table, Tag, List, Typography, Spin, Alert, Calendar, Badge } from 'antd';
import { 
  FileTextOutlined, 
  NotificationOutlined, 
  AppstoreOutlined, 
  ClockCircleOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../../services/api';

const { Title, Text } = Typography;

const DashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await api.get('/dashboard/stats');
        setData(response.data);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Erreur lors du chargement des statistiques du tableau de bord');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Spin size="large" tip="Chargement du tableau de bord..." />
      </div>
    );
  }

  if (error) {
    return <Alert message="Erreur" description={error} type="error" showIcon />;
  }

  const { counts, upcomingAlerts, calendarSteps } = data;

  // Calendar cell renderer
  const dateCellRender = (value) => {
    const dateStr = value.format('YYYY-MM-DD');
    const listData = calendarSteps.filter(step => dayjs(step.date).format('YYYY-MM-DD') === dateStr);
    
    return (
      <ul className="events" style={{ listStyle: 'none', padding: 0 }}>
        {listData.map((item) => (
          <li key={item.id}>
            <Badge status={item.completed ? 'success' : 'processing'} text={item.title} />
          </li>
        ))}
      </ul>
    );
  };

  const alertColumns = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date) => dayjs(date).format('DD/MM/YYYY'),
      sorter: (a, b) => dayjs(a.date).unix() - dayjs(b.date).unix(),
    },
    {
      title: 'Événement - Étape',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'Statut',
      dataIndex: 'completed',
      key: 'completed',
      render: (completed) => (
        <Tag color={completed ? 'green' : 'gold'}>
          {completed ? 'Terminé' : 'En attente'}
        </Tag>
      ),
    },
  ];

  return (
    <div className="dashboard-page">
      <Title level={2}>Tableau de Bord</Title>
      
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card bordered={false} hoverable>
            <Statistic
              title="Avis Générés"
              value={counts.avis}
              prefix={<FileTextOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false} hoverable>
            <Statistic
              title="Annonces Générées"
              value={counts.annonces}
              prefix={<NotificationOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false} hoverable>
            <Statistic
              title="Événements Corporates"
              value={counts.events}
              prefix={<AppstoreOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card 
            title={<span><ClockCircleOutlined /> Alertes Imminentes (J à J+7)</span>} 
            bordered={false}
            extra={<Text type="secondary">{upcomingAlerts.length} alertes</Text>}
          >
            <Table 
              dataSource={upcomingAlerts} 
              columns={alertColumns} 
              rowKey="id" 
              pagination={{ pageSize: 5 }}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card 
            title={<span><CalendarOutlined /> Calendrier des Opérations</span>} 
            bordered={false}
          >
            <Calendar 
              fullscreen={false} 
              cellRender={dateCellRender} 
              headerRender={({ value, type, onChange, onTypeChange }) => {
                return (
                  <div style={{ padding: 10, textAlign: 'center' }}>
                    <Text strong>{value.format('MMMM YYYY')}</Text>
                  </div>
                );
              }}
            />
          </Card>
        </Col>
      </Row>
      
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="Dernières Activités" bordered={false}>
            <List
              itemLayout="horizontal"
              dataSource={[
                { title: 'Avis AV-001-2026 généré', description: 'Généré par Admin le 17/03/2026' },
                { title: 'Annonce AN-002-2026 diffusée', description: 'Diffusée par Admin le 16/03/2026' },
              ]}
              renderItem={item => (
                <List.Item>
                  <List.Item.Meta
                    title={item.title}
                    description={item.description}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
