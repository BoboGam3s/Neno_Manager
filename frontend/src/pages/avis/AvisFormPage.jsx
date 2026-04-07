import React, { useState, useEffect } from 'react';
import { 
  Form, Input, Button, DatePicker, Select, Card, Checkbox, 
  Table, Space, Divider, Steps, message, Spin, Row, Col 
} from 'antd';
import { 
  SaveOutlined, ArrowLeftOutlined, CalendarOutlined, 
  FileTextOutlined, AppstoreOutlined 
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import dayjs from 'dayjs';

const { Option } = Select;

const AvisFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [evenements, setEvenements] = useState([]);
  const [valeurs, setValeurs] = useState([]);
  const [calendarTemplates, setCalendarTemplates] = useState([]);
  const [articles, setArticles] = useState([]);
  const [references, setReferences] = useState([]);
  const [calendarSteps, setCalendarSteps] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [selectedEventConfig, setSelectedEventConfig] = useState(null);
  const [formSchema, setFormSchema] = useState([]);
  const [avisList, setAvisList] = useState([]);

  // Initial load
  useEffect(() => {
    fetchBaseData();
    if (id) fetchAvis();
  }, [id]);

  const fetchBaseData = async () => {
    try {
      const [evResp, valResp, avResp] = await Promise.all([
        api.get('/evenements'),
        api.get('/config/valeurs'),
        api.get('/avis')
      ]);
      setEvenements(evResp.data);
      setValeurs(valResp.data);
      setAvisList(avResp.data);
    } catch (err) {
      message.error("Erreur de chargement des données de base");
    }
  };

  const fetchAvis = async () => {
    setLoading(true);
    try {
      const resp = await api.get(`/avis/${id}`);
      const avis = resp.data;
      setSelectedEventId(avis.evenement_id);
      form.setFieldsValue({
        ...avis,
        date_generation: dayjs(avis.date_generation),
        valeurs: avis.contenu_json?.valeurs || [],
        references: avis.contenu_json?.references || [],
        articles: avis.contenu_json?.articles || [],
        calendrier_type_id: avis.calendrier?.calendrier_type_id,
        date_reference_j: avis.calendrier?.date_reference_j ? dayjs(avis.calendrier.date_reference_j) : null,
      });
      if (avis.calendrier?.etapes) {
        setCalendarSteps(avis.calendrier.etapes);
      }
      
      const evt = evenements.find(e => e.id === avis.evenement_id);
      if (evt?.config) {
        setSelectedEventConfig(evt.config);
        if (evt.config.form_schema) setFormSchema(typeof evt.config.form_schema === 'string' ? JSON.parse(evt.config.form_schema) : evt.config.form_schema);
      }
      
      fetchEventConfigs(avis.evenement_id);
    } catch (err) {
      message.error("Erreur de chargement de l'avis");
    } finally {
      setLoading(false);
    }
  };

  const fetchEventConfigs = async (evId) => {
    try {
      const [artResp, refResp, calResp] = await Promise.all([
        api.get(`/config/articles?evenement_id=${evId}`),
        api.get(`/config/references?evenement_id=${evId}`),
        api.get(`/config/calendriers-types?evenement_id=${evId}`)
      ]);
      setArticles(artResp.data);
      setReferences(refResp.data);
      setCalendarTemplates(calResp.data);
    } catch (err) {
      console.error("Failed to fetch event configs");
    }
  };

  const handleEventChange = (val) => {
    setSelectedEventId(val);
    fetchEventConfigs(val);
    const evt = evenements.find(e => e.id === val);
    let schema = [];
    let config = null;

    if (evt && evt.config) {
      config = evt.config;
      setSelectedEventConfig(config);
      if (config.form_schema) {
        schema = typeof config.form_schema === 'string' ? JSON.parse(config.form_schema) : config.form_schema;
      }
    }
    setFormSchema(schema);

    form.setFieldsValue({ 
      references: [], 
      articles: [], 
      calendrier_type_id: null,
      article_loi: config?.article_loi || '',
      article_reglement_general: config?.article_reglement_general || '',
      circulaire_cdvm: config?.circulaire_cdvm || '',
      instance: config?.instance || ''
    });
    setCalendarSteps([]);
  };

  const renderDynamicField = (field) => {
    switch(field.type) {
      case 'date':
        return <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />;
      case 'number':
        return <Input type="number" />;
      case 'select':
        return <Select><Option value="val1">Option 1 (To map)</Option></Select>;
      case 'textarea':
        return <Input.TextArea rows={3} />;
      case 'text':
      default:
        return <Input />;
    }
  };

  const generateCalendar = async () => {
    const templateId = form.getFieldValue('calendrier_type_id');
    const refDate = form.getFieldValue('date_reference_j');
    if (!templateId || !refDate) {
      return message.warning("Veuillez choisir un modèle et une date J");
    }

    try {
      const resp = await api.post('/avis/generate-calendar', {
        templateId,
        referenceDate: refDate.format('YYYY-MM-DD')
      });
      setCalendarSteps(resp.data);
      message.success("Calendrier généré");
    } catch (err) {
      message.error("Erreur de génération du calendrier");
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const payload = {
        evenement_id: values.evenement_id,
        date_generation: values.date_generation.format('YYYY-MM-DD'),
        statut: values.statut || 'brouillon',
        contenu_json: {
          valeurs: values.valeurs,
          references: values.references,
          articles: values.articles
        },
        abroge_avis_id: values.abroge_avis_id,
        calendrier: {
          calendrier_type_id: values.calendrier_type_id,
          date_reference_j: values.date_reference_j?.format('YYYY-MM-DD'),
          etapes: calendarSteps
        }
      };

      if (id) {
        await api.put(`/avis/${id}`, payload);
        message.success("Avis mis à jour");
      } else {
        await api.post('/avis', payload);
        message.success("Avis créé");
      }
      navigate('/avis');
    } catch (err) {
      console.error(err);
      message.error("Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  const calendarColumns = [
    { title: 'Ordre', dataIndex: 'ordre', key: 'ordre', width: 80 },
    { title: 'Libellé', dataIndex: 'libelle', key: 'libelle' },
    { 
      title: 'Date Calculée', 
      dataIndex: 'date_calculee', 
      key: 'date_calculee',
      render: (d) => dayjs(d).format('DD/MM/YYYY')
    },
    { 
      title: 'Date Forcée', 
      key: 'date_forcee',
      render: (_, record, index) => (
        <DatePicker 
          disabled={record.is_locked}
          value={record.date_forcee ? dayjs(record.date_forcee) : null}
          onChange={(val) => {
            const newSteps = [...calendarSteps];
            newSteps[index].date_forcee = val ? val.format('YYYY-MM-DD') : null;
            setCalendarSteps(newSteps);
          }}
          format="DD/MM/YYYY"
        />
      )
    },
    { 
      title: 'Verrou', 
      dataIndex: 'is_locked', 
      key: 'is_locked',
      render: (l) => l ? <Tag color="red">FIXE</Tag> : <Tag color="green">MODIF</Tag>
    }
  ];

  if (loading && !evenements.length) return <div style={{ textAlign: 'center', padding: 50 }}><Spin size="large" /></div>;

  return (
    <div className="fade-in">
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/avis')}>Retour</Button>
        <h2 style={{ margin: 0 }}>{id ? `Modifier l'Avis ${form.getFieldValue('numero') || ''}` : 'Nouvel Avis'}</h2>
      </Space>

      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ statut: 'brouillon' }}>
        <Row gutter={24}>
          {/* Left Column: Basic Info & Content */}
          <Col span={14}>
            <Card title={<span><AppstoreOutlined /> Informations Générales</span>} style={{ marginBottom: 24 }}>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="evenement_id" label="Événement Corporate" rules={[{ required: true }]}>
                    <Select onChange={handleEventChange} placeholder="Sélectionner un événement">
                      {(Array.isArray(evenements) ? evenements : []).map(e => <Option key={e.id} value={e.id}>{e.nom}</Option>)}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="date_generation" label="Date de l'Avis" rules={[{ required: true }]}>
                    <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="statut" label="Statut">
                <Select>
                  <Option value="brouillon">Brouillon</Option>
                  <Option value="valide">Validé</Option>
                  <Option value="diffuse" disabled>Diffusé (Auto)</Option>
                </Select>
              </Form.Item>
              <Form.Item name="abroge_avis_id" label="Avis Abrogé (Optionnel)">
                <Select placeholder="Sélectionner l'Avis à abroger" allowClear showSearch optionFilterProp="children">
                  {avisList.filter(a => a.id !== parseInt(id)).map(a => (
                    <Option key={a.id} value={a.id}>{a.numero} - {a.evenement?.nom}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Card>

            <Card title={<span><FileTextOutlined /> Contenu de l'Avis</span>} style={{ marginBottom: 24 }}>
              <Form.Item name="valeurs" label="Valeurs concernées">
                <Select mode="multiple" placeholder="Sélectionner les valeurs">
                  {(Array.isArray(valeurs) ? valeurs : []).map(v => <Option key={v.id} value={v.id}>{v.ticker} - {v.libelle}</Option>)}
                </Select>
              </Form.Item>

              <Divider>Références & Articles</Divider>
              
              <Form.Item name="references" label="Références Réglementaires">
                <Select mode="multiple" placeholder="Sélectionner les références">
                  {(Array.isArray(references) ? references : []).map(r => <Option key={r.id} value={r.id}>{r.type}: {r.contenu.substring(0, 50)}...</Option>)}
                </Select>
              </Form.Item>

              <Form.Item name="articles" label="Articles Multilingues">
                <Checkbox.Group style={{ width: '100%' }}>
                  <Row>
                    {(Array.isArray(articles) ? articles : []).map(a => (
                      <Col span={24} key={a.id}>
                        <Checkbox value={a.id} style={{ marginBottom: 8 }}>
                          Article {a.ordre}: {a.contenu_fr.substring(0, 100)}...
                        </Checkbox>
                      </Col>
                    ))}
                  </Row>
                </Checkbox.Group>
              </Form.Item>
            </Card>

            {formSchema.length > 0 && (
              <Card title={<span><AppstoreOutlined /> Détails Spécifiques à l'Événement</span>} style={{ marginBottom: 24 }}>
                <Row gutter={16}>
                  {formSchema.map(f => (
                    <Col span={12} key={f.key}>
                      <Form.Item 
                        name={['contenu_json', f.key]} 
                        label={f.label_fr || f.key} 
                        rules={[{ required: f.required }]}
                      >
                        {renderDynamicField(f)}
                      </Form.Item>
                    </Col>
                  ))}
                </Row>
              </Card>
            )}

            {selectedEventConfig && (
              <Card title="Cadre Légal & Réglementaire Auto-peuplé" style={{ marginBottom: 24 }}>
                 <Row gutter={16}>
                   <Col span={12}>
                     <Form.Item name="article_loi" label="Loi">
                       <Input disabled />
                     </Form.Item>
                   </Col>
                   <Col span={12}>
                     <Form.Item name="article_reglement_general" label="Règlement Général">
                       <Input disabled />
                     </Form.Item>
                   </Col>
                 </Row>
                 <Row gutter={16}>
                   <Col span={12}>
                     <Form.Item name="circulaire_cdvm" label="Circulaire CDVM">
                       <Input disabled />
                     </Form.Item>
                   </Col>
                   <Col span={12}>
                     <Form.Item name="instance" label="Instance">
                       <Input disabled />
                     </Form.Item>
                   </Col>
                 </Row>
              </Card>
            )}
          </Col>

          {/* Right Column: Calendar */}
          <Col span={10}>
            <Card 
              title={<span><CalendarOutlined /> Calendrier de l'Opération</span>} 
              extra={<Button type="dashed" onClick={generateCalendar}>Recalculer</Button>}
            >
              <Form.Item name="calendrier_type_id" label="Modèle de Calendrier">
                <Select placeholder="Choisir un modèle" allowClear>
                  {(Array.isArray(calendarTemplates) ? calendarTemplates : []).map(t => <Option key={t.id} value={t.id}>{t.nom}</Option>)}
                </Select>
              </Form.Item>

              <Form.Item name="date_reference_j" label="Date de Référence (J)">
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>

              <Table 
                dataSource={Array.isArray(calendarSteps) ? calendarSteps : []} 
                columns={calendarColumns} 
                pagination={false} 
                size="small" 
                rowKey="etape_type_id"
              />
            </Card>

            <div style={{ marginTop: 24, textAlign: 'right' }}>
              <Button type="primary" htmlType="submit" size="large" icon={<SaveOutlined />} loading={loading}>
                Enregistrer l'Avis
              </Button>
            </div>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default AvisFormPage;
