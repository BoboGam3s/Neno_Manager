import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, Checkbox, message, Card, Tooltip } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, FileTextOutlined, BookOutlined, TagOutlined, CalendarOutlined, AppstoreOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const EvenementsPage = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [form] = Form.useForm();

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await api.get('/evenements');
      setEvents(response.data);
    } catch (error) {
      message.error('Erreur lors du chargement des événements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleAdd = () => {
    setEditingEvent(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingEvent(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleTableDelete = async (id) => {
    try {
      await api.delete(`/evenements/${id}`);
      message.success('Événement supprimé');
      fetchEvents();
    } catch (error) {
      message.error('Erreur lors de la suppression');
    }
  };

  const onFinish = async (values) => {
    try {
      if (editingEvent) {
        await api.put(`/evenements/${editingEvent.id}`, values);
        message.success('Événement mis à jour');
      } else {
        await api.post('/evenements', values);
        message.success('Événement créé');
      }
      setIsModalOpen(false);
      fetchEvents();
    } catch (error) {
      message.error(error.response?.data?.message || 'Une erreur est survenue');
    }
  };

  const columns = [
    { title: 'N°', dataIndex: 'numero', key: 'numero', width: 80 },
    { title: 'Nom', dataIndex: 'nom', key: 'nom' },
    { title: 'OST', dataIndex: 'has_ost', key: 'has_ost', render: (val) => val ? 'Oui' : '-' },
    { title: 'Avis', dataIndex: 'has_avis', key: 'has_avis', render: (val) => val ? 'Oui' : '-' },
    { title: 'Annonce', dataIndex: 'has_annonce', key: 'has_annonce', render: (val) => val ? 'Oui' : '-' },
    { title: 'Codes ISO', key: 'iso', render: (_, r) => <small>{r.code_iso_avis}/{r.code_iso_annonce}</small> },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Ouvrir le Dashboard de l'Événement">
            <Button type="primary" icon={<AppstoreOutlined />} onClick={() => navigate(`/evenements/${record.id}`)} />
          </Tooltip>
          <Tooltip title="Gérer les références">
            <Button icon={<FileTextOutlined />} onClick={() => navigate(`/parametrage/references?evenement_id=${record.id}`)} />
          </Tooltip>
          <Tooltip title="Gérer les articles">
            <Button icon={<BookOutlined />} onClick={() => navigate(`/parametrage/articles?evenement_id=${record.id}`)} />
          </Tooltip>
          <Tooltip title="Gérer les codes ISO">
            <Button icon={<TagOutlined />} onClick={() => navigate(`/parametrage/codes-iso?evenement_id=${record.id}`)} />
          </Tooltip>
          <Tooltip title="Gérer les calendriers">
            <Button icon={<CalendarOutlined />} onClick={() => navigate(`/parametrage/calendriers?evenement_id=${record.id}`)} />
          </Tooltip>
          <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Button icon={<DeleteOutlined />} danger onClick={() => handleTableDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Événements Corporates</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          Ajouter un événement
        </Button>
      </div>
      
      <Card>
        <Table 
          columns={columns} 
          dataSource={events} 
          rowKey="id" 
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingEvent ? "Modifier l'événement" : "Ajouter un événement"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="numero" label="Numéro" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="nom" label="Nom" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <div style={{ display: 'flex', gap: 24, marginBottom: 16 }}>
            <Form.Item name="has_ost" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Checkbox>OST</Checkbox>
            </Form.Item>
            <Form.Item name="has_avis" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Checkbox>Avis</Checkbox>
            </Form.Item>
            <Form.Item name="has_annonce" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Checkbox>Annonce</Checkbox>
            </Form.Item>
          </div>
          <Form.Item name="code_iso_avis" label="Code ISO Avis">
            <Input />
          </Form.Item>
          <Form.Item name="code_iso_annonce" label="Code ISO Annonce">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default EvenementsPage;
