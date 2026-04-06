import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Card, Modal, Form, Input, Select, Popconfirm, App, Drawer, Checkbox, Tooltip } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SettingOutlined, SaveOutlined } from '@ant-design/icons';
import api from '../../services/api';

const DestinatairesPage = () => {
  const { message: messageApi } = App.useApp();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form] = Form.useForm();
  
  const [isAlertMenuOpen, setIsAlertMenuOpen] = useState(false);
  const [currentDestinataire, setCurrentDestinataire] = useState(null);
  const [alertConfigLoading, setAlertConfigLoading] = useState(false);
  const [alertConfigData, setAlertConfigData] = useState([]);
  const [eventsList, setEventsList] = useState([]);

  useEffect(() => {
    fetchDestinataires();
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const resp = await api.get('/evenements');
      setEventsList(resp.data);
    } catch (err) {
      console.error("Failed to load events", err);
    }
  };

  const fetchDestinataires = async () => {
    setLoading(true);
    try {
      const resp = await api.get('/destinataires');
      setData(resp.data);
    } catch (err) {
      messageApi.error("Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/destinataires/${id}`);
      messageApi.success("Destinataire supprimé");
      fetchDestinataires();
    } catch (err) {
      messageApi.error("Erreur lors de la suppression");
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (editingItem) {
        await api.put(`/destinataires/${editingItem.id}`, values);
        messageApi.success("Destinataire mis à jour");
      } else {
        await api.post('/destinataires', values);
        messageApi.success("Destinataire créé");
      }
      setIsModalOpen(false);
      fetchDestinataires();
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenAlertConfig = async (record) => {
    setCurrentDestinataire(record);
    setIsAlertMenuOpen(true);
    setAlertConfigLoading(true);
    try {
      const resp = await api.get(`/destinataires/${record.id}/alertes`);
      const existingConfig = resp.data;
      
      const tableData = eventsList.map(event => {
        const config = existingConfig.find(c => c.evenement_id === event.id);
        return {
          key: event.id,
          evenement_id: event.id,
          nom: event.nom,
          alert_avis: config ? config.alert_avis : false,
          alert_ost: config ? config.alert_ost : false,
          alert_calendrier: config ? config.alert_calendrier : false,
        };
      });
      setAlertConfigData(tableData);
    } catch (err) {
      messageApi.error("Erreur chargement configuration des alertes");
    } finally {
      setAlertConfigLoading(false);
    }
  };

  const handleCheckboxChange = (evenement_id, field, checked) => {
    setAlertConfigData(prev => 
      prev.map(item => 
        item.evenement_id === evenement_id ? { ...item, [field]: checked } : item
      )
    );
  };

  const handleSaveAlertConfig = async () => {
    setAlertConfigLoading(true);
    try {
      await api.put(`/destinataires/${currentDestinataire.id}/alertes`, { alerts: alertConfigData });
      messageApi.success("Configuration des alertes sauvegardée");
      setIsAlertMenuOpen(false);
    } catch (err) {
      messageApi.error("Erreur lors de la sauvegarde");
    } finally {
      setAlertConfigLoading(false);
    }
  };

  const alertColumns = [
    { title: 'Événement Corporate', dataIndex: 'nom', key: 'nom' },
    { 
      title: 'Alerte Avis', 
      dataIndex: 'alert_avis', 
      key: 'alert_avis',
      render: (val, record) => <Checkbox checked={val} onChange={(e) => handleCheckboxChange(record.evenement_id, 'alert_avis', e.target.checked)} />
    },
    { 
      title: 'Alerte Annonce/OST', 
      dataIndex: 'alert_ost', 
      key: 'alert_ost',
      render: (val, record) => <Checkbox checked={val} onChange={(e) => handleCheckboxChange(record.evenement_id, 'alert_ost', e.target.checked)} />
    },
    { 
      title: 'Alerte Calendrier (Rappels)', 
      dataIndex: 'alert_calendrier', 
      key: 'alert_calendrier',
      render: (val, record) => <Checkbox checked={val} onChange={(e) => handleCheckboxChange(record.evenement_id, 'alert_calendrier', e.target.checked)} />
    }
  ];

  const columns = [
    { title: 'Nom', dataIndex: 'nom', key: 'nom' },
    { title: 'Organisation', dataIndex: 'organisation', key: 'organisation' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Role', dataIndex: 'role', key: 'role' },
    { title: 'Catégorie', dataIndex: 'categorie', key: 'categorie' },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Configurer Alertes">
            <Button icon={<SettingOutlined />} onClick={() => handleOpenAlertConfig(record)} />
          </Tooltip>
          <Tooltip title="Modifier">
            <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          </Tooltip>
          <Popconfirm title="Supprimer ?" onConfirm={() => handleDelete(record.id)}>
            <Tooltip title="Supprimer">
              <Button type="primary" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0 }}>Gestion des Destinataires</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>Ajouter</Button>
      </div>
      
      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} />

      <Modal
        title={editingItem ? "Modifier Destinataire" : "Ajouter Destinataire"}
        open={isModalOpen}
        onOk={handleModalOk}
        onCancel={() => setIsModalOpen(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="nom" label="Nom Complet" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="organisation" label="Organisation" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="role" label="Role">
            <Input />
          </Form.Item>
          <Form.Item name="categorie" label="Catégorie" rules={[{ required: true }]}>
            <Select options={[
              { label: 'Sociétés de Bourse', value: 'Sociétés de Bourse' },
              { label: 'Banques', value: 'Banques' },
              { label: 'AMMC', value: 'AMMC' },
              { label: 'Maroclear', value: 'Maroclear' },
              { label: 'Emetteurs', value: 'Emetteurs' },
              { label: 'Médias', value: 'Médias' }
            ]} />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title={currentDestinataire ? `Configurer les alertes pour ${currentDestinataire.nom}` : "Alertes"}
        placement="right"
        width={800}
        onClose={() => setIsAlertMenuOpen(false)}
        open={isAlertMenuOpen}
        extra={
          <Button type="primary" icon={<SaveOutlined />} onClick={handleSaveAlertConfig} loading={alertConfigLoading}>
            Enregistrer
          </Button>
        }
      >
        <Table 
          columns={alertColumns} 
          dataSource={alertConfigData} 
          loading={alertConfigLoading}
          pagination={{ pageSize: 20 }}
          size="small"
        />
      </Drawer>
    </div>
  );
};

export default DestinatairesPage;
