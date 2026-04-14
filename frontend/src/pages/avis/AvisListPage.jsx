import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Card, Tag, Input, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SearchOutlined, DownloadOutlined, SendOutlined, FileTextOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import dayjs from 'dayjs';

const AvisListPage = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [evenements, setEvenements] = useState([]);
  const [filters, setFilters] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvenements();
    fetchAvis();
  }, []);

  const fetchEvenements = async () => {
    try {
      const resp = await api.get('/evenements');
      setEvenements(resp.data);
    } catch (err) {
      console.error('Failed to fetch events');
    }
  };

  const fetchAvis = async (currentFilters = filters) => {
    setLoading(true);
    try {
      const params = { ...currentFilters };
      const resp = await api.get('/avis', { params });
      setData(resp.data);
    } catch (err) {
      message.error("Erreur lors du chargement des avis");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/avis/${id}`);
      message.success("Avis supprimé");
      fetchAvis();
    } catch (err) {
      message.error("Erreur lors de la suppression");
    }
  };

  const handleDownload = async (record, lang = 'fr') => {
    try {
      // If path exists, we could directly open it, but for secure access we can use the backend proxy or rely on dynamic download.
      // To cleanly adapt, simply passing lang to an updated download endpoint.
      const response = await api.get(`/avis/${record.id}/download?lang=${lang}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Avis_${record.numero}_${lang.toUpperCase()}.docx`);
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
      await api.post(`/avis/${record.id}/generate`);
      message.success("Documents trilingues générés avec succès");
      fetchAvis();
    } catch (err) {
      message.error("Erreur lors de la génération");
    } finally {
      setLoading(false);
    }
  };

  const handleDiffuse = async (id) => {
    setLoading(true);
    try {
      await api.post(`/avis/${id}/diffuse`);
      message.success("Avis diffusé par email");
      fetchAvis();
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
      dataIndex: ['evenement', 'nom'],
      key: 'evenement'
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
          <Button icon={<EyeOutlined />} onClick={() => navigate(`/avis/view/${record.id}`)} />
          <Button type="primary" icon={<EditOutlined />} onClick={() => navigate(`/avis/edit/${record.id}`)} />
          <Popconfirm title="Générer les 3 versions langues ?" onConfirm={() => handleGenerateTrilingual(record)}>
            <Button icon={<FileTextOutlined />} title="Générer Trilingue" />
          </Popconfirm>
          <Space.Compact>
            <Button onClick={() => handleDownload(record, 'fr')} title="FR">FR</Button>
            <Button onClick={() => handleDownload(record, 'ar')} title="AR">AR</Button>
            <Button onClick={() => handleDownload(record, 'en')} title="EN">EN</Button>
          </Space.Compact>
          {record.statut === 'valide' && (
            <Popconfirm title="Diffuser cet avis par email ?" onConfirm={() => handleDiffuse(record.id)}>
              <Button icon={<SendOutlined />} title="Diffuser" />
            </Popconfirm>
          )}
          <Popconfirm title="Supprimer cet avis ?" onConfirm={() => handleDelete(record.id)}>
            <Button type="primary" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0 }}>Gestion des Avis</h1>
        <Button 
          type="primary" 
          icon={<PlusOutlined />} 
          size="large"
          onClick={() => navigate('/avis/new')}
        >
          Créer un Avis
        </Button>
      </div>

      <Card style={{ marginBottom: 24 }}>
        <Space wrap>
          <Input 
            placeholder="Rechercher par numéro" 
            prefix={<SearchOutlined />} 
            onChange={(e) => setFilters({ ...filters, numero: e.target.value })}
            onPressEnter={() => fetchAvis()}
            style={{ width: 250 }}
          />
          <Select
            placeholder="Filtrer par événement"
            allowClear
            style={{ width: 250 }}
            onChange={(val) => {
              const newFilters = { ...filters, evenement_id: val };
              setFilters(newFilters);
              fetchAvis(newFilters);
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
              fetchAvis(newFilters);
            }}
            options={[
              { label: 'Brouillon', value: 'brouillon' },
              { label: 'Validé', value: 'valide' },
              { label: 'Diffusé', value: 'diffuse' }
            ]}
          />
          <Button type="primary" onClick={() => fetchAvis()}>Filtrer</Button>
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

export default AvisListPage;
