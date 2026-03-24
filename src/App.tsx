import { useState, useMemo, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import { Search, Info, Map, ChevronRight } from 'lucide-react';
import './App.css';
import { 
  MOCK_NODES, 
  MOCK_EDGES, 
  CATEGORY_COLORS, 
  CATEGORY_LABELS, 
  findShortestPath 
} from './data';
import type { Category } from './data';

function App() {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<Category | 'All'>('All');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  
  // Path finding state
  const [pathSource, setPathSource] = useState<string>('');
  const [pathTarget, setPathTarget] = useState<string>('');
  const [activePath, setActivePath] = useState<string[] | null>(null);

  const echartsRef = useRef<any>(null);

  const filteredNodes = useMemo(() => {
    let nodes = MOCK_NODES;
    if (filterCategory !== 'All') {
      nodes = nodes.filter(n => n.category === filterCategory);
    }
    return nodes;
  }, [filterCategory]);

  const filteredEdges = useMemo(() => {
    const nodeIds = new Set(filteredNodes.map(n => n.id));
    return MOCK_EDGES.filter(e => nodeIds.has(e.source) && nodeIds.has(e.target));
  }, [filteredNodes]);

  const handleNodeClick = (params: any) => {
    if (params.dataType === 'node') {
      setSelectedNodeId(params.data.id);
      setActivePath(null); // Clear path when clicking a node
    }
  };

  const handleSearch = () => {
    if (!search.trim()) return;
    const found = MOCK_NODES.find(n => n.name.includes(search));
    if (found) {
      setSelectedNodeId(found.id);
      
      // If we are filtering, we might need to reset filter to show it
      if (filterCategory !== 'All' && found.category !== filterCategory) {
        setFilterCategory('All');
      }
      
      const chart = echartsRef.current?.getEchartsInstance();
      if (chart) {
        // Highlight in echarts
        chart.dispatchAction({
          type: 'highlight',
          dataIndex: MOCK_NODES.findIndex(n => n.id === found.id)
        });
      }
    } else {
      alert('未找到相关节点');
    }
  };

  const handleFindPath = () => {
    if (!pathSource || !pathTarget) return;
    const path = findShortestPath(pathSource, pathTarget);
    if (path) {
      setActivePath(path);
      setSelectedNodeId(null);
    } else {
      alert('未找到这两者之间的路径');
      setActivePath(null);
    }
  };

  const selectedNode = MOCK_NODES.find(n => n.id === selectedNodeId);
  const relatedEdges = selectedNode 
    ? MOCK_EDGES.filter(e => e.source === selectedNodeId || e.target === selectedNodeId)
    : [];

  const option = useMemo(() => {
    const data = filteredNodes.map(node => {
      const isPathNode = activePath?.includes(node.id);
      return {
        id: node.id,
        name: node.name,
        category: node.category,
        symbolSize: node.symbolSize || 50,
        itemStyle: {
          color: CATEGORY_COLORS[node.category],
          borderColor: isPathNode ? '#000' : '#fff',
          borderWidth: isPathNode ? 4 : 2,
          shadowBlur: isPathNode ? 10 : 0,
          shadowColor: 'rgba(0,0,0,0.5)'
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{b}'
        }
      };
    });

    const links = filteredEdges.map(edge => {
      const isPathEdge = activePath && (
        activePath.findIndex((id, idx) => id === edge.source && activePath[idx+1] === edge.target) !== -1 ||
        activePath.findIndex((id, idx) => id === edge.target && activePath[idx+1] === edge.source) !== -1
      );

      return {
        source: edge.source,
        target: edge.target,
        label: {
          show: true,
          formatter: edge.label,
          fontSize: 10
        },
        lineStyle: {
          width: isPathEdge ? 4 : 1,
          color: isPathEdge ? '#e74c3c' : '#aaa',
          curveness: 0.1
        }
      };
    });

    return {
      tooltip: {
        show: true,
        formatter: (params: any) => {
          if (params.dataType === 'node') {
            const node = MOCK_NODES.find(n => n.id === params.data.id);
            return `${node?.name}<br/><span style="color:#888;font-size:12px;">${CATEGORY_LABELS[node?.category as Category]}</span>`;
          }
          return params.data.label.formatter;
        }
      },
      series: [
        {
          type: 'graph',
          layout: 'force',
          data,
          links,
          roam: true,
          label: {
            position: 'right'
          },
          force: {
            repulsion: 1000,
            edgeLength: 150
          },
          edgeSymbol: ['none', 'arrow'],
          edgeSymbolSize: [0, 8]
        }
      ]
    };
  }, [filteredNodes, filteredEdges, activePath]);

  return (
    <div className="app-container">
      <header className="header">
        <div className="title-section">
          <h1>钧瓷知识图谱可视化</h1>
        </div>
        
        <div className="controls">
          <select 
            className="filter-select"
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value as Category | 'All')}
          >
            <option value="All">全部分类</option>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>

          <div className="search-box">
            <Search className="search-icon" size={16} />
            <input 
              type="text" 
              className="search-input"
              placeholder="搜索节点，如：出戟尊"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <button className="btn" onClick={handleSearch}>搜索</button>
        </div>
      </header>

      <main className="main-content">
        <div className="graph-container">
          <ReactECharts 
            ref={echartsRef}
            option={option} 
            style={{ height: '100%', width: '100%' }}
            onEvents={{
              click: handleNodeClick
            }}
          />
          
          <div className="legend-panel">
            <div className="legend-title">图例 (节点类型)</div>
            <div className="legend-items">
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <div className="legend-item" key={key}>
                  <div className="color-dot" style={{ backgroundColor: CATEGORY_COLORS[key as Category] }}></div>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="side-panel">
          {/* Path Query Section */}
          <div className="related-section-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Map size={18} /> 路径查询
          </div>
          <div className="path-query-panel" style={{ marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            <select className="path-select" style={{ flex: 1 }} value={pathSource} onChange={e => setPathSource(e.target.value)}>
              <option value="">起点节点</option>
              {MOCK_NODES.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
            </select>
            <span style={{ color: '#888' }}>-</span>
            <select className="path-select" style={{ flex: 1 }} value={pathTarget} onChange={e => setPathTarget(e.target.value)}>
              <option value="">终点节点</option>
              {MOCK_NODES.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
            </select>
            <button className="btn" style={{ width: '100%', marginTop: '8px' }} onClick={handleFindPath}>
              查询关联路径
            </button>
          </div>

          {activePath && (
            <div style={{ marginBottom: '2rem' }}>
              <div className="related-section-title">路径结果</div>
              <div style={{ padding: '1rem', background: '#f8f9fa', borderRadius: '8px' }}>
                {activePath.map((nodeId, idx) => {
                  const node = MOCK_NODES.find(n => n.id === nodeId);
                  return (
                    <div key={nodeId} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <div className="color-dot" style={{ backgroundColor: CATEGORY_COLORS[node?.category as Category] }}></div>
                      <span style={{ fontWeight: 600 }}>{node?.name}</span>
                      {idx < activePath.length - 1 && <ChevronRight size={14} color="#888" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {!selectedNode && !activePath && (
            <div className="empty-state">
              <Info size={48} color="#dee2e6" />
              <p>点击图谱中的节点<br/>查看详细信息和关联图谱</p>
            </div>
          )}

          {selectedNode && (
            <div className="node-detail">
              <div className="node-detail-header">
                <div 
                  className="node-category-badge"
                  style={{ backgroundColor: CATEGORY_COLORS[selectedNode.category] }}
                >
                  {CATEGORY_LABELS[selectedNode.category]}
                </div>
                <h2 className="node-title">{selectedNode.name}</h2>
              </div>

              {selectedNode.description && (
                <div className="node-description">
                  {selectedNode.description}
                </div>
              )}

              <div className="related-section">
                <div className="related-section-title">关联节点 ({relatedEdges.length})</div>
                <div className="related-list">
                  {relatedEdges.map((edge, idx) => {
                    const isSource = edge.source === selectedNodeId;
                    const targetNodeId = isSource ? edge.target : edge.source;
                    const targetNode = MOCK_NODES.find(n => n.id === targetNodeId);
                    
                    if (!targetNode) return null;

                    return (
                      <div 
                        key={idx} 
                        className="related-item"
                        onClick={() => setSelectedNodeId(targetNode.id)}
                      >
                        <div className="relation-label">
                          {isSource ? edge.label : `被${edge.label}`}
                        </div>
                        <div className="color-dot" style={{ backgroundColor: CATEGORY_COLORS[targetNode.category] }}></div>
                        <div className="related-name">{targetNode.name}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}

export default App;
