import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message, Card, InputNumber, Checkbox, Divider } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';

const CalendriersTypesPage = () => {
  const [calendars, setCalendars] = useState([]);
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

  const fetchCalendars = useCallback(async () => {
    setLoading(true);
    try {
      const url = evenementId 
        ? `/config/calendriers-types?evenement_id=${evenementId}`
        : '/config/calendriers-types';
        
      const response = await api.get(url);
      setCalendars(response.data);
    } catch (error) {
      message.error('Erreur lors du chargement des calendriers');
    } finally {
      setLoading(false);
    }
  }, [evenementId]);

  useEffect(() => {
    fetchCalendars();
    fetchEvents();
  }, [fetchCalendars, fetchEvents]);

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    form.setFieldsValue({ etapes: [{ ordre: 1, libelle: 'Date J', offset_jours: 0, type_date: 'saisie', has_rappel: false }] });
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
      await api.delete(`/config/calendriers-types/${id}`);
      message.success('Calendrier supprimé');
      fetchCalendars();
    } catch (error) {
      message.error('Erreur lors de la suppression');
    }
  };

  const onFinish = async (values) => {
    try {
      if (editingItem) {
        await api.put(`/config/calendriers-types/${editingItem.id}`, values);
        message.success('Calendrier mis à jour');
      } else {
        await api.post('/config/calendriers-types', values);
        message.success('Calendrier créé');
      }
      setIsModalOpen(false);
      fetchCalendars();
    } catch (error) {
      message.error('Une erreur est survenue');
    }
  };

  const columns = [
    { 
      title: 'Événement', 
      dataIndex: 'evenement_id', 
      key: 'evenement',
      render: (id) => events.find(e => e.id === id)?.nom || 'Inconnu'
    },
    { title: 'Nom', dataIndex: 'nom', key: 'nom' },
    { 
      title: 'Étapes', 
      dataIndex: 'etapes', 
      key: 'etapes_count',
      render: (etapes) => etapes?.length || 0
    },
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
        <h2>Modèles de Calendriers</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          Ajouter un modèle
        </Button>
      </div>
      
      <Card title={evenementId ? `Filtré par Événement ID: ${evenementId}` : "Tous les modèles"}>
        <Table 
          columns={columns} 
          dataSource={calendars} 
          rowKey="id" 
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingItem ? "Modifier le modèle" : "Ajouter un modèle"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
        width={900}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="evenement_id" label="Événement" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Select placeholder="Sélectionnez un événement">
                {events.map(e => (
                  <Select.Option key={e.id} value={e.id}>{e.nom}</Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="nom" label="Nom du modèle" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Input />
            </Form.Item>
          </div>

          <Divider orientation="left">Étapes du calendrier</Divider>
          
          <Form.List name="etapes">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Space key={key} style={{ display: 'flex', marginBottom: 8, alignItems: 'start' }} align="baseline">
                    <Form.Item
                      {...restField}
                      name={[name, 'ordre']}
                      rules={[{ required: true, message: 'Requis' }]}
                    >
                      <InputNumber placeholder="Ordre" min={1} style={{ width: 60 }} />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'libelle']}
                      rules={[{ required: true, message: 'Requis' }]}
                    >
                      <Input placeholder="Libellé de l'étape" style={{ width: 200 }} />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'offset_jours']}
                      rules={[{ required: true, message: 'Requis' }]}
                    >
                      <InputNumber placeholder="Offset (jours)" style={{ width: 100 }} />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'type_date']}
                      rules={[{ required: true, message: 'Requis' }]}
                    >
                      <Select placeholder="Type" style={{ width: 150 }}>
                        <Select.Option value="saisie">Saisie manuelle</Select.Option>
                        <Select.Option value="calc_modif">Calculé (Modif.)</Select.Option>
                        <Select.Option value="calc_non_modif">Calculé (Fixe)</Select.Option>
                      </Select>
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'has_rappel']}
                      valuePropName="checked"
                    >
                      <Checkbox>Rappel</Checkbox>
                    </Form.Item>
                    <Button type="link" onClick={() => remove(name)} icon={<DeleteOutlined />} danger />
                  </Space>
                ))}
                <Form.Item>
                  <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                    Ajouter une étape
                  </Button>
                </Form.Item>
              </>
            )}
          </Form.List>
        </Form>
      </Modal>
    </div>
  );
};

export default CalendriersTypesPage;
