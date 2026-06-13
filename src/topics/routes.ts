import type { RouteConfig, IceBreakerRoute, TopicType } from '@/types'

export const routeConfigs: RouteConfig[] = [
  {
    type: 'relaxed',
    name: '轻松破冰',
    emoji: '🌸',
    description: '从轻松话题入手，循序渐进打开话匣子',
    gradient: 'from-green-400 to-teal-500',
    stages: [
      {
        name: '第一阶段：热身',
        emoji: '🌱',
        topicTypes: ['music', 'recommend'],
        description: '从音乐、好物推荐开始，轻松不尴尬'
      },
      {
        name: '第二阶段：互动',
        emoji: '🌿',
        topicTypes: ['gossip', 'silly'],
        description: '加点八卦和脑洞，气氛活跃起来'
      },
      {
        name: '第三阶段：深入',
        emoji: '🌳',
        topicTypes: ['trouble', 'deep'],
        description: '聊聊烦心事和深度话题，拉近彼此距离'
      }
    ]
  },
  {
    type: 'heartfelt',
    name: '走心深度',
    emoji: '💫',
    description: '直达内心的深度路线，适合老友相聚',
    gradient: 'from-purple-400 to-pink-500',
    stages: [
      {
        name: '第一阶段：回忆',
        emoji: '📷',
        topicTypes: ['music', 'recommend'],
        description: '从有故事的音乐和好物切入'
      },
      {
        name: '第二阶段：倾诉',
        emoji: '💬',
        topicTypes: ['trouble', 'deep'],
        description: '分享烦恼和思考，互相支持'
      },
      {
        name: '第三阶段：走心',
        emoji: '❤️',
        topicTypes: ['deep', 'gossip'],
        description: '深度话题配合轻松八卦，张弛有度'
      }
    ]
  },
  {
    type: 'hilarious',
    name: '爆笑派对',
    emoji: '🎉',
    description: '全程高能沙雕路线，笑到停不下来',
    gradient: 'from-orange-400 to-red-500',
    stages: [
      {
        name: '第一阶段：预热',
        emoji: '🔥',
        topicTypes: ['gossip', 'silly'],
        description: '八卦加沙雕，快速升温'
      },
      {
        name: '第二阶段：爆笑',
        emoji: '🤣',
        topicTypes: ['silly', 'silly', 'gossip'],
        description: '加倍无厘头，笑料不断'
      },
      {
        name: '第三阶段：高潮',
        emoji: '🎊',
        topicTypes: ['silly', 'trouble', 'silly'],
        description: '沙雕中穿插烦心事，反差拉满'
      }
    ]
  }
]

export function getRouteConfig(type: IceBreakerRoute): RouteConfig | undefined {
  return routeConfigs.find(r => r.type === type)
}

export function getRouteTopicOrder(type: IceBreakerRoute): TopicType[] {
  const config = getRouteConfig(type)
  if (!config) return []
  return config.stages.flatMap(stage => stage.topicTypes)
}

export function shuffleTopicsByRoute(
  topicIds: string[],
  getTypeById: (id: string) => TopicType | undefined,
  route: IceBreakerRoute
): string[] {
  const routeOrder = getRouteTopicOrder(route)
  if (routeOrder.length === 0) {
    return [...topicIds].sort(() => Math.random() - 0.5)
  }

  const topicsByType: Record<string, string[]> = {}
  topicIds.forEach(id => {
    const type = getTypeById(id)
    if (type) {
      if (!topicsByType[type]) topicsByType[type] = []
      topicsByType[type].push(id)
    }
  })

  Object.keys(topicsByType).forEach(type => {
    topicsByType[type].sort(() => Math.random() - 0.5)
  })

  const result: string[] = []
  const usedTopics = new Set<string>()

  const typePointers: Record<string, number> = {}
  routeOrder.forEach(type => {
    if (!typePointers[type]) typePointers[type] = 0
  })

  const maxIterations = Math.max(...Object.values(topicsByType).map(arr => arr.length)) * routeOrder.length + 10
  let iterations = 0

  while (usedTopics.size < topicIds.length && iterations < maxIterations) {
    iterations++
    for (const type of routeOrder) {
      const typeList = topicsByType[type] || []
      const pointer = typePointers[type] || 0
      if (pointer < typeList.length) {
        const topicId = typeList[pointer]
        if (!usedTopics.has(topicId)) {
          result.push(topicId)
          usedTopics.add(topicId)
        }
        typePointers[type] = pointer + 1
      }
    }
  }

  topicIds.forEach(id => {
    if (!usedTopics.has(id)) {
      result.push(id)
    }
  })

  return result
}
