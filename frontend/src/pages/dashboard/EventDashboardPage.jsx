import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Table, Button, Statistic, Space, Tag, message, Spin, Divider } from 'antd';
import { FileTextOutlined, PlusOutlined, NotificationOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import dayjs from 'dayjs';

const EventDashboardPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [eventData, setEventData] = useState(null);
  const [avisList, setAvisList] = useState([]);
  const [annoncesList, setAnnoncesList] = useState([]);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [evResp, avisResp, annResp] = await Promise.all([
        api.get(`/evenements/${id}`),
        api.get(`/avis?evenement_id=${id}`),
        api.get(`/annonces?evenement_id=${id}`)
      ]);
      setEventData(evResp.data);
      setAvisList(avisResp.data);
      setAnnoncesList(annResp.data);
    } catch (err) {
      message.error("Erreur lors du chargement des données de l'événement");
    } finally {
      setLoading(false);
    }
  };

  const columnsAvis = [
    { title: 'Numéro', dataIndex: 'numero', key: 'numero', render: (text) => <strong>{text}</strong> },
    { title: 'Date', dataIndex: 'date_generation', key: 'date', render: d => dayjs(d).format('DD/MM/YYYY') },
    { title: 'Statut', dataIndex: 'statut', key: 'statut', render: s => <Tag color={s==='valide'?'green':'default'}>{s}</Tag> },
    { title: 'Action', key: 'action', render: (_, r) => <Button size="small" onClick={() => navigate(`/avis/edit/${r.id}`)}>Détails</Button> }
  ];

  const columnsAnnonces = [
    { title: 'Numéro', dataIndex: 'numero', key: 'numero', render: (text) => <strong>{text}</strong> },
    { title: 'Date', dataIndex: 'date_generation', key: 'date', render: d => dayjs(d).format('DD/MM/YYYY') },
    { title: 'Statut', dataIndex: 'statut', key: 'statut', render: s => <Tag color={s==='valide'?'green':'default'}>{s}</Tag> },
    { title: 'Action', key: 'action', render: (_, r) => <Button size="small" onClick={() => navigate(`/annonces/edit/${r.id}`)}>Détails</Button> }
  ];

  if (loading) return <div style={{ textAlign: 'center', padding: 50 }}><Spin size="large" /></div>;
  if (!eventData) return <div>Événement non trouvé</div>;

  const config = eventData.config || {};

  return (
    <div className="fade-in">
      <Space style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', width: '100%' }}>
        <h2>Tableau de bord : {eventData.nom}</h2>
        <Space>
          {config?.can_generate_avis !== false && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/avis/new')}>Créer Avis</Button>
          )}
          {config?.can_generate_annonce !== false && (
            <Button type="primary" style={{ background: '#52c41a', borderColor: '#52c41a' }} icon={<PlusOutlined />} onClick={() => navigate('/annonces/new')}>
              Créer Annonce
            </Button>
          )}
        </Space>
      </Space>

      <Row gutter={24} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card>
            <Statistic title="Avis Créés" value={avisList.length} prefix={<FileTextOutlined />} />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic title="Annonces Créées" value={annoncesList.length} prefix={<NotificationOutlined />} />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <p><strong>Code ISO :</strong> {config.code_iso_avis || config.code_iso_annonce || 'N/A'}</p>
            <p><strong>Type de Calendrier :</strong> <Tag color={config.calendrier_type ? "blue" : "default"}>{config.calendrier_type ? 'Oui' : 'Non'}</Tag></p>
          </Card>
        </Col>
      </Row>

      <Row gutter={24}>
        <Col span={12}>
          <Card title={<Space><FileTextOutlined /> Liste des Avis</Space>}>
            <Table dataSource={avisList} columns={columnsAvis} rowKey="id" pagination={{ pageSize: 5 }} size="small" />
          </Card>
        </Col>
        <Col span={12}>
          <Card title={<Space><NotificationOutlined /> Liste des Annonces</Space>}>
            <Table dataSource={annoncesList} columns={columnsAnnonces} rowKey="id" pagination={{ pageSize: 5 }} size="small" />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default EventDashboardPage;
