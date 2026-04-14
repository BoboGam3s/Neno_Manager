import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Card, Tag, Input, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SearchOutlined, DownloadOutlined, SendOutlined, FileTextOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import dayjs from 'dayjs';

const AnnonceListPage = () => {
  console.log('AnnonceListPage mounting');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [evenements, setEvenements] = useState([]);
  const [filters, setFilters] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvenements();
    fetchAnnonces();
  }, []);

  const fetchEvenements = async () => {
    try {
      const resp = await api.get('/evenements');
      setEvenements(resp.data);
    } catch (err) {
      console.error('Failed to fetch events');
    }
  };

  const fetchAnnonces = async (currentFilters = filters) => {
    setLoading(true);
    try {
      const params = { ...currentFilters };
      const resp = await api.get('/annonces', { params });
      setData(resp.data);
    } catch (err) {
      message.error("Erreur lors du chargement des annonces");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/annonces/${id}`);
      message.success("Annonce supprimée");
      fetchAnnonces();
    } catch (err) {
      message.error("Erreur lors de la suppression");
    }
  };

  const handleDownload = async (record, lang = 'fr') => {
    try {
      const response = await api.get(`/annonces/${record.id}/download?lang=${lang}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Annonce_${record.numero}_${lang.toUpperCase()}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      message.error("Erreur lors du téléchargement");
    }
  };

  const handleGenerateTrilingual = async (record) => {
    setLoading(true);
    try {
      await api.post(`/annonces/${record.id}/generate`);
      message.success("Documents trilingues générés avec succès");
      fetchAnnonces();
    } catch (err) {
      message.error("Erreur lors de la génération");
    } finally {
      setLoading(false);
    }
  };

  const handleDiffuse = async (id) => {
    setLoading(true);
    try {
      await api.post(`/annonces/${id}/diffuse`);
      message.success("Annonce diffusée par email");
      fetchAnnonces();
    } catch (err) {
      message.error(err.response?.data?.message || "Erreur lors de la diffusion");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Numéro',
      dataIndex: 'numero',
      key: 'numero',
      render: (text) => <span style={{ fontWeight: 'bold' }}>{text}</span>
    },
    {
      title: 'Événement',
      key: 'evenement',
      render: (_, record) => record.evenement?.nom || 'N/A'
    },
    {
      title: 'Date Génération',
      dataIndex: 'date_generation',
      key: 'date_generation',
      render: (date) => dayjs(date).format('DD/MM/YYYY')
    },
    {
      title: 'Version',
      dataIndex: 'version',
      key: 'version',
      render: (v) => <Tag color="blue">v{v}</Tag>
    },
    {
      title: 'Statut',
      dataIndex: 'statut',
      key: 'statut',
      render: (statut) => {
        const colors = { brouillon: 'orange', valide: 'green', diffuse: 'purple' };
        return <Tag color={colors[statut] || 'default'}>{statut ? statut.toUpperCase() : 'N/A'}</Tag>;
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button icon={<EyeOutlined />} onClick={() => navigate(`/annonces/view/${record.id}`)} />
          <Button type="primary" icon={<EditOutlined />} onClick={() => navigate(`/annonces/edit/${record.id}`)} />
          <Popconfirm title="Générer les 3 versions langues ?" onConfirm={() => handleGenerateTrilingual(record)}>
            <Button icon={<FileTextOutlined />} title="Générer Trilingue" />
          </Popconfirm>
          <Space.Compact>
            <Button onClick={() => handleDownload(record, 'fr')} title="FR">FR</Button>
            <Button onClick={() => handleDownload(record, 'ar')} title="AR">AR</Button>
            <Button onClick={() => handleDownload(record, 'en')} title="EN">EN</Button>
          </Space.Compact>
          {record.statut === 'valide' && (
            <Popconfirm title="Diffuser cette annonce par email ?" onConfirm={() => handleDiffuse(record.id)}>
              <Button icon={<SendOutlined />} title="Diffuser" />
            </Popconfirm>
          )}
          <Popconfirm title="Supprimer cette annonce ?" onConfirm={() => handleDelete(record.id)}>
            <Button type="primary" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0 }}>Gestion des Annonces</h1>
        <Button 
          type="primary" 
          icon={<PlusOutlined />} 
          size="large"
          onClick={() => navigate('/annonces/new')}
        >
          Créer une Annonce
        </Button>
      </div>

      <Card style={{ marginBottom: 24 }}>
        <Space wrap>
          <Input 
            placeholder="Rechercher par numéro" 
            prefix={<SearchOutlined />} 
            onChange={(e) => setFilters({ ...filters, numero: e.target.value })}
            onPressEnter={() => fetchAnnonces()}
            style={{ width: 250 }}
          />
          <Select
            placeholder="Filtrer par événement"
            allowClear
            style={{ width: 250 }}
            onChange={(val) => {
              const newFilters = { ...filters, evenement_id: val };
              setFilters(newFilters);
              fetchAnnonces(newFilters);
            }}
            options={(Array.isArray(evenements) ? evenements : []).map(e => ({ label: e.nom, value: e.id }))}
          />
          <Select
            placeholder="Statut"
            allowClear
            style={{ width: 150 }}
            onChange={(val) => {
              const newFilters = { ...filters, statut: val };
              setFilters(newFilters);
              fetchAnnonces(newFilters);
            }}
            options={[
              { label: 'Brouillon', value: 'brouillon' },
              { label: 'Validé', value: 'valide' },
              { label: 'Diffusé', value: 'diffuse' }
            ]}
          />
          <Button type="primary" onClick={() => fetchAnnonces()}>Filtrer</Button>
        </Space>
      </Card>

      <Table 
        columns={columns} 
        dataSource={data} 
        rowKey="id" 
        loading={loading}
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
};

export default AnnonceListPage;
