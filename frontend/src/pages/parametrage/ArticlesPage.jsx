import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, Tabs, message, Card, InputNumber } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';

const { TabPane } = Tabs;

const ArticlesPage = () => {
  const [articles, setArticles] = useState([]);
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

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const url = evenementId 
        ? `/config/articles?evenement_id=${evenementId}`
        : '/config/articles';
        
      const response = await api.get(url);
      setArticles(response.data);
    } catch (error) {
      message.error('Erreur lors du chargement des articles');
    } finally {
      setLoading(false);
    }
  }, [evenementId]);

  useEffect(() => {
    fetchArticles();
    fetchEvents();
  }, [fetchArticles, fetchEvents]);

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
      await api.delete(`/config/articles/${id}`);
      message.success('Article supprimé');
      fetchArticles();
    } catch (error) {
      message.error('Erreur lors de la suppression');
    }
  };

  const onFinish = async (values) => {
    try {
      if (editingItem) {
        await api.put(`/config/articles/${editingItem.id}`, values);
        message.success('Article mis à jour');
      } else {
        await api.post('/config/articles', values);
        message.success('Article créé');
      }
      setIsModalOpen(false);
      fetchArticles();
    } catch (error) {
      message.error('Une erreur est survenue');
    }
  };

  const columns = [
    { title: 'Ordre', dataIndex: 'ordre', key: 'ordre', width: 80, sorter: (a, b) => a.ordre - b.ordre },
    { 
      title: 'Événement', 
      dataIndex: 'evenement_id', 
      key: 'evenement',
      render: (id) => events.find(e => e.id === id)?.nom || 'Global'
    },
    { title: 'Contenu (FR)', dataIndex: 'contenu_fr', key: 'contenu_fr', ellipsis: true },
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
        <h2>Articles (Multilingue)</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          Ajouter un article
        </Button>
      </div>
      
      <Card title={evenementId ? `Filtré par Événement ID: ${evenementId}` : "Tous les articles"}>
        <Table 
          columns={columns} 
          dataSource={articles} 
          rowKey="id" 
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingItem ? "Modifier l'article" : "Ajouter un article"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
        width={800}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="evenement_id" label="Événement" rules={[{ required: true }]} style={{ flex: 2 }}>
              <Select placeholder="Sélectionnez un événement">
                {events.map(e => (
                  <Select.Option key={e.id} value={e.id}>{e.nom}</Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="ordre" label="Ordre" rules={[{ required: true }]} style={{ flex: 1 }}>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
          </div>

          <Tabs defaultActiveKey="1">
            <TabPane tab="Français" key="1">
              <Form.Item name="contenu_fr" label="Contenu FR" rules={[{ required: true }]}>
                <Input.TextArea rows={6} />
              </Form.Item>
            </TabPane>
            <TabPane tab="Arabe" key="2">
              <Form.Item name="contenu_ar" label="Contenu AR">
                <Input.TextArea rows={6} style={{ direction: 'rtl' }} />
              </Form.Item>
            </TabPane>
            <TabPane tab="Anglais" key="3">
              <Form.Item name="contenu_en" label="Contenu EN">
                <Input.TextArea rows={6} />
              </Form.Item>
            </TabPane>
          </Tabs>
        </Form>
      </Modal>
    </div>
  );
};

export default ArticlesPage;
