export type Category = 'Item' | 'Kiln' | 'Era' | 'Decoration' | 'Feature' | 'Culture' | 'Person';

export interface GraphNode {
  id: string;
  name: string;
  category: Category;
  description?: string;
  symbolSize?: number;
  imageUrl?: string;
}

export interface GraphEdge {
  source: string;
  target: string;
  label: string;
}

export const CATEGORY_COLORS: Record<Category, string> = {
  Item: '#ee6666',
  Kiln: '#fac858',
  Era: '#91cc75',
  Decoration: '#73c0de',
  Feature: '#3ba272',
  Culture: '#fc8452',
  Person: '#9a60b4'
};

export const CATEGORY_LABELS: Record<Category, string> = {
  Item: '钧瓷器物',
  Kiln: '窑口',
  Era: '年代',
  Decoration: '纹饰',
  Feature: '工艺特征',
  Culture: '文化标签',
  Person: '历史人物'
};

export const MOCK_NODES: GraphNode[] = [
  { id: '1', name: '出戟尊', category: 'Item', description: '宋代钧窑代表作，器身有出戟装饰，釉色窑变丰富。', symbolSize: 50 },
  { id: '2', name: '玫瑰紫釉花盆', category: 'Item', description: '典型的宫廷用瓷，底部刻有数目字。', symbolSize: 50 },
  { id: '3', name: '葡萄紫釉海棠式花盆', category: 'Item', description: '海棠造型，通体施葡萄紫釉，绚丽夺目。', symbolSize: 45 },
  { id: '4', name: '天青釉碗', category: 'Item', description: '民窑经典器型，天青色纯正，有蚯蚓走泥纹。', symbolSize: 40 },
  { id: '10', name: '禹州神垕镇窑', category: 'Kiln', description: '钧瓷发源地及核心产区，烧造历史悠久。', symbolSize: 60 },
  { id: '11', name: '扒村窑', category: 'Kiln', description: '重要的地方窑口，受钧窑影响深远。', symbolSize: 40 },
  { id: '20', name: '北宋', category: 'Era', description: '钧瓷的鼎盛时期，成为皇家御用。', symbolSize: 60 },
  { id: '21', name: '金代', category: 'Era', description: '钧窑继续发展，器型更趋民间实用。', symbolSize: 40 },
  { id: '22', name: '元代', category: 'Era', description: '钧窑系大范围扩散，器物厚重。', symbolSize: 40 },
  { id: '30', name: '蚯蚓走泥纹', category: 'Decoration', description: '钧瓷特有的釉面纹理，形似蚯蚓在泥中爬过留下的痕迹。', symbolSize: 50 },
  { id: '31', name: '兔丝纹', category: 'Decoration', description: '细密如兔毛的纹理。', symbolSize: 40 },
  { id: '40', name: '窑变', category: 'Feature', description: '入窑一色，出窑万彩，通过温度和气氛控制釉色变化。', symbolSize: 55 },
  { id: '41', name: '铜红釉', category: 'Feature', description: '以氧化铜为呈色剂，在还原焰中烧成红釉，是钧窑的首创。', symbolSize: 55 },
  { id: '42', name: '支钉烧', category: 'Feature', description: '满釉支烧工艺，底部留有细小支钉痕。', symbolSize: 45 },
  { id: '50', name: '宋代五大名窑', category: 'Culture', description: '汝、官、哥、钧、定。', symbolSize: 60 },
  { id: '51', name: '皇家御用', category: 'Culture', description: '专为宫廷烧造，底部常刻有一至十的数字。', symbolSize: 50 },
  { id: '60', name: '宋徽宗', category: 'Person', description: '宋朝皇帝，艺术修养极高，将钧窑列为御用窑口。', symbolSize: 60 },
  { id: '61', name: '乾隆帝', category: 'Person', description: '清代皇帝，对钧瓷极度喜爱，曾作诗赞美并在宫中大量收藏。', symbolSize: 55 }
];

export const MOCK_EDGES: GraphEdge[] = [
  { source: '1', target: '20', label: '属于' },
  { source: '1', target: '10', label: '产自' },
  { source: '1', target: '40', label: '具有' },
  { source: '1', target: '50', label: '位列' },
  { source: '2', target: '20', label: '属于' },
  { source: '2', target: '10', label: '产自' },
  { source: '2', target: '41', label: '工艺' },
  { source: '2', target: '51', label: '标签' },
  { source: '2', target: '60', label: '御用' },
  { source: '3', target: '20', label: '属于' },
  { source: '3', target: '10', label: '产自' },
  { source: '3', target: '41', label: '工艺' },
  { source: '4', target: '21', label: '属于' },
  { source: '4', target: '11', label: '产自' },
  { source: '4', target: '30', label: '特有纹理' },
  { source: '10', target: '50', label: '名列' },
  { source: '10', target: '60', label: '设立官窑' },
  { source: '20', target: '60', label: '统治者' },
  { source: '41', target: '40', label: '实现' },
  { source: '1', target: '61', label: '赋诗赞美' },
  { source: '2', target: '61', label: '收藏把玩' },
  { source: '30', target: '40', label: '伴随产生' }
];

// Helper to find path between two nodes (BFS)
export const findShortestPath = (sourceId: string, targetId: string): string[] | null => {
  if (sourceId === targetId) return [sourceId];
  
  const adjList: Record<string, string[]> = {};
  MOCK_NODES.forEach(n => adjList[n.id] = []);
  MOCK_EDGES.forEach(e => {
    adjList[e.source].push(e.target);
    adjList[e.target].push(e.source); // undirected for path finding
  });

  const queue: string[] = [sourceId];
  const visited = new Set<string>([sourceId]);
  const parent: Record<string, string> = {};

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === targetId) {
      const path = [];
      let curr = targetId;
      while (curr) {
        path.unshift(curr);
        curr = parent[curr];
      }
      return path;
    }

    for (const neighbor of adjList[current]) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        parent[neighbor] = current;
        queue.push(neighbor);
      }
    }
  }
  return null;
};
