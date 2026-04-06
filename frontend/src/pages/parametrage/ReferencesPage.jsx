import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message, Card } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';

const ReferencesPage = () => {
  const [refs, setRefs] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchParams] = useSearchParams();
  const [form] = Form.useForm();
  
  const evenementId = searchParams.get('evenement_id');

  const fetchEvents = useCallback(async () => {
    try {
      const response = await api.get('/evenements');
      setEvents(response.data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const fetchRefs = useCallback(async () => {
    setLoading(true);
    try {
      const url = evenementId 
        ? `/config/references?evenement_id=${evenementId}`
        : '/config/references';
        
      const response = await api.get(url);
      setRefs(response.data);
    } catch (error) {
      message.error('Erreur lors du chargement des références');
    } finally {
      setLoading(false);
    }
  }, [evenementId]);

  useEffect(() => {
    fetchRefs();
    fetchEvents();
  }, [fetchRefs, fetchEvents]);

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    if (evenementId) {
      form.setFieldsValue({ evenement_id: parseInt(evenementId) });
    }
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/config/references/${id}`);
      message.success('Référence supprimée');
      fetchRefs();
    } catch (error) {
      message.error('Erreur lors de la suppression');
    }
  };

  const onFinish = async (values) => {
    try {
      if (editingItem) {
        await api.put(`/config/references/${editingItem.id}`, values);
        message.success('Référence mise à jour');
      } else {
        await api.post('/config/references', values);
        message.success('Référence créée');
      }
      setIsModalOpen(false);
      fetchRefs();
    } catch (error) {
      message.error('Une erreur est survenue');
    }
  };

  const columns = [
    { 
      title: 'Événement', 
      dataIndex: 'evenement_id', 
      key: 'evenement',
      render: (id) => events.find(e => e.id === id)?.nom || 'Global'
    },
    { title: 'Type', dataIndex: 'type', key: 'type' },
    { title: 'Contenu', dataIndex: 'contenu', key: 'contenu' },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Button icon={<DeleteOutlined />} danger onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Références Réglementaires</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          Ajouter une référence
        </Button>
      </div>
      
      <Card title={evenementId ? `Filtré par Événement ID: ${evenementId}` : "Toutes les références"}>
        <Table 
          columns={columns} 
          dataSource={refs} 
          rowKey="id" 
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingItem ? "Modifier la référence" : "Ajouter une référence"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="evenement_id" label="Événement" rules={[{ required: true }]}>
            <Select placeholder="Sélectionnez un événement">
              {events.map(e => (
                <Select.Option key={e.id} value={e.id}>{e.nom}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="type" label="Type" rules={[{ required: true }]}>
            <Select placeholder="Type de référence">
              <Select.Option value="loi">Loi</Select.Option>
              <Select.Option value="règl">Règlement</Select.Option>
              <Select.Option value="circ">Circulaire</Select.Option>
              <Select.Option value="instance">Instance</Select.Option>
              <Select.Option value="avis_approbation">Avis d'approbation</Select.Option>
              <Select.Option value="note_info">Note d'information</Select.Option>
              <Select.Option value="avis">Avis</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="contenu" label="Contenu" rules={[{ required: true }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ReferencesPage;
