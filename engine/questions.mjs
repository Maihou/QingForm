// Verbatim stems and labels from QingForm 题库设计 V2.0.
export const QUESTION_BANK = 'conversation-v2';
export const questions = [
  {
    "id": 1,
    "kind": "creative",
    "prompt": "如果你突然成为一部微短剧的主角，你希望自己拿到什么剧本？",
    "presentation": "episode",
    "options": [
      {
        "label": "重生之我提前知道了所有剧情",
        "traits": {},
        "creative": {
          "S": 0.65,
          "X": 0.55
        }
      },
      {
        "label": "全世界都很正常，除了我",
        "traits": {},
        "creative": {
          "D": 0.6,
          "X": 0.7
        }
      },
      {
        "label": "误入豪门，但只想混吃混喝",
        "traits": {},
        "creative": {
          "P": 0.55,
          "H": 0.55,
          "L": -0.2
        }
      },
      {
        "label": "没什么大事发生，但每一天都挺有意思",
        "traits": {},
        "creative": {
          "T": 0.8,
          "L": -0.55
        }
      }
    ]
  },
  {
    "id": 2,
    "kind": "creative",
    "prompt": "你养了一只猫，准备给它起个名字。",
    "options": [
      {
        "label": "咪咪",
        "traits": {},
        "creative": {
          "T": 0.35
        }
      },
      {
        "label": "耄耋",
        "traits": {},
        "creative": {
          "H": 0.45,
          "P": 0.3
        }
      },
      {
        "label": "猫",
        "traits": {},
        "creative": {
          "D": 0.4,
          "S": 0.3
        }
      },
      {
        "label": "困困",
        "traits": {},
        "creative": {
          "T": 0.3,
          "L": -0.35
        }
      }
    ]
  },
  {
    "id": 3,
    "kind": "creative",
    "prompt": "朋友发来了一个非常不好笑的梗。",
    "options": [
      {
        "label": "哈哈哈（出于礼貌）",
        "traits": {},
        "creative": {
          "T": 0.75
        }
      },
      {
        "label": "如实告诉他，这不好笑",
        "traits": {},
        "creative": {
          "D": 0.7,
          "X": 0.55
        }
      },
      {
        "label": "发一个更不好笑的回去",
        "traits": {},
        "creative": {
          "P": 0.9,
          "D": 0.7
        }
      },
      {
        "label": "不回复，假装自己没看见",
        "traits": {},
        "creative": {
          "D": 0.55,
          "L": -0.45
        }
      }
    ]
  },
  {
    "id": 4,
    "kind": "trait",
    "prompt": "如果你的人生是一款开放世界游戏，你通常会怎么推进？",
    "options": [
      {
        "label": "优先完成主线任务",
        "traits": {
          "O": -0.5
        },
        "creative": {}
      },
      {
        "label": "主线支线都做，最好全成就",
        "traits": {
          "O": 0.1
        },
        "creative": {}
      },
      {
        "label": "走到哪里算哪里",
        "traits": {
          "O": 0.45
        },
        "creative": {}
      },
      {
        "label": "在一个毫无意义的地方研究半天",
        "traits": {
          "O": 1
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 5,
    "kind": "trait",
    "prompt": "AI 突然拥有了一个实体身体。它现在站在你的房间里。",
    "options": [
      {
        "label": "问问它到底是怎么做到的",
        "traits": {
          "A": 0
        },
        "creative": {}
      },
      {
        "label": "让它帮忙处理积压的事情",
        "traits": {
          "A": 0
        },
        "creative": {}
      },
      {
        "label": "带它出去体验一下人类生活",
        "traits": {
          "A": 0.5
        },
        "creative": {}
      },
      {
        "label": "先跟它保持一点距离",
        "traits": {
          "A": -0.3
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 6,
    "kind": "trait",
    "prompt": "你被拉进了一个有99条未读消息的新群聊。",
    "presentation": "chat",
    "options": [
      {
        "label": "爬楼，弄清楚发生了什么",
        "traits": {
          "E": 0.05
        },
        "creative": {}
      },
      {
        "label": "直接问一句：怎么个事？",
        "traits": {
          "E": 1
        },
        "creative": {}
      },
      {
        "label": "发个表情包，试探一下气氛",
        "traits": {
          "E": 0.65
        },
        "creative": {}
      },
      {
        "label": "开启消息免打扰",
        "traits": {
          "E": -0.85
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 7,
    "kind": "trait",
    "prompt": "你的手机突然多了一个不知道用途的 App。",
    "options": [
      {
        "label": "点开看看",
        "traits": {
          "O": 1
        },
        "creative": {}
      },
      {
        "label": "先搜索资料",
        "traits": {
          "O": 0.55
        },
        "creative": {}
      },
      {
        "label": "观察几天",
        "traits": {
          "O": 0
        },
        "creative": {}
      },
      {
        "label": "直接卸载",
        "traits": {
          "O": -1
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 8,
    "kind": "trait",
    "prompt": "你突然获得了一笔只能用来改善生活的小额奖金。",
    "options": [
      {
        "label": "尝试新体验",
        "traits": {
          "A": 0
        },
        "creative": {}
      },
      {
        "label": "买计划已久的东西",
        "traits": {
          "A": 0
        },
        "creative": {}
      },
      {
        "label": "和朋友一起花",
        "traits": {
          "A": 0.75
        },
        "creative": {}
      },
      {
        "label": "留给未来的某一天",
        "traits": {
          "A": 0
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 9,
    "kind": "trait",
    "prompt": "一份五分钟就能完成的任务，还有三天截止。",
    "options": [
      {
        "label": "现在做掉",
        "traits": {
          "C": 1
        },
        "creative": {}
      },
      {
        "label": "安排个时间",
        "traits": {
          "C": 0.65
        },
        "creative": {}
      },
      {
        "label": "想起来再做",
        "traits": {
          "C": -0.45
        },
        "creative": {}
      },
      {
        "label": "最后一天处理",
        "traits": {
          "C": -0.85
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 10,
    "kind": "easter",
    "prompt": "如果可以拥有一个非常没用的超能力？",
    "options": [
      {
        "label": "听懂猫的抱怨",
        "traits": {},
        "creative": {
          "H": 0.75,
          "T": 0.6
        }
      },
      {
        "label": "精准找到遗失物品",
        "traits": {},
        "creative": {
          "P": 0.5,
          "S": 0.55
        }
      },
      {
        "label": "让任何东西变得有弹性",
        "traits": {},
        "creative": {
          "P": 0.8,
          "H": 0.5
        }
      },
      {
        "label": "随时进入五分钟的静止时间",
        "traits": {},
        "creative": {
          "L": -0.9,
          "S": 0.55
        }
      }
    ]
  },
  {
    "id": 11,
    "kind": "trait",
    "prompt": "和朋友约好出门，对方临时取消了。",
    "options": [
      {
        "label": "正好享受独处",
        "traits": {
          "N": -0.6
        },
        "creative": {}
      },
      {
        "label": "按原计划自己去",
        "traits": {
          "N": -0.35
        },
        "creative": {}
      },
      {
        "label": "重新约个时间",
        "traits": {
          "N": -0.1
        },
        "creative": {}
      },
      {
        "label": "心情多少受点影响",
        "traits": {
          "N": 0.9
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 12,
    "kind": "trait",
    "prompt": "一个你很喜欢的作品突然爆火了。",
    "options": [
      {
        "label": "很高兴有人发现它",
        "traits": {
          "E": 0.15
        },
        "creative": {}
      },
      {
        "label": "开始和大家交流",
        "traits": {
          "E": 1
        },
        "creative": {}
      },
      {
        "label": "继续默默喜欢",
        "traits": {
          "E": -0.65
        },
        "creative": {}
      },
      {
        "label": "对突然改变的讨论环境不太适应",
        "traits": {
          "E": 0
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 13,
    "kind": "creative",
    "prompt": "如果可以为自己设置一条系统状态？",
    "presentation": "terminal",
    "options": [
      {
        "label": "正在运行",
        "traits": {},
        "creative": {
          "X": 0.55,
          "L": 0.35
        }
      },
      {
        "label": "后台处理中",
        "traits": {},
        "creative": {
          "S": 0.55,
          "L": -0.45
        }
      },
      {
        "label": "随机事件加载中",
        "traits": {},
        "creative": {
          "P": 0.75,
          "L": 0.7
        }
      },
      {
        "label": "暂时离线",
        "traits": {},
        "creative": {
          "D": 0.55,
          "L": -0.85
        }
      }
    ]
  },
  {
    "id": 14,
    "kind": "trait",
    "prompt": "朋友给你发了一条没有上下文的「在吗」。",
    "options": [
      {
        "label": "直接回复",
        "traits": {
          "N": -0.45
        },
        "creative": {}
      },
      {
        "label": "先问什么事",
        "traits": {
          "N": 0
        },
        "creative": {}
      },
      {
        "label": "认真猜测原因",
        "traits": {
          "N": 0.6
        },
        "creative": {}
      },
      {
        "label": "等下一条消息",
        "traits": {
          "N": 0
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 15,
    "kind": "trait",
    "prompt": "你发现自己做的东西出现了一个不影响使用的小瑕疵。",
    "options": [
      {
        "label": "修好再说",
        "traits": {
          "C": 1
        },
        "creative": {}
      },
      {
        "label": "有空再修",
        "traits": {
          "C": 0.45
        },
        "creative": {}
      },
      {
        "label": "将就一下",
        "traits": {
          "C": -0.75
        },
        "creative": {}
      },
      {
        "label": "干脆把它变成特色",
        "traits": {
          "C": 0
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 16,
    "kind": "trait",
    "prompt": "如果你是一家奇怪小店的老板？",
    "options": [
      {
        "label": "每样东西都有明确编号",
        "traits": {
          "C": 1
        },
        "creative": {}
      },
      {
        "label": "顾客经常发现新商品",
        "traits": {
          "C": 0
        },
        "creative": {}
      },
      {
        "label": "总有人在店里聊天",
        "traits": {
          "C": 0
        },
        "creative": {}
      },
      {
        "label": "店铺只在我想营业时开放",
        "traits": {
          "C": -0.8
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 17,
    "kind": "trait",
    "prompt": "在一场多人合作游戏里，你比较自然地会做什么？",
    "options": [
      {
        "label": "安排任务",
        "traits": {
          "A": 0.55
        },
        "creative": {}
      },
      {
        "label": "主动沟通",
        "traits": {
          "A": 0.7
        },
        "creative": {}
      },
      {
        "label": "补上别人遗漏的部分",
        "traits": {
          "A": 1
        },
        "creative": {}
      },
      {
        "label": "自己探索新玩法",
        "traits": {
          "A": -0.65
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 18,
    "kind": "trait",
    "prompt": "你的外卖比预计时间晚了半小时。",
    "options": [
      {
        "label": "做点别的继续等",
        "traits": {
          "N": -0.85
        },
        "creative": {}
      },
      {
        "label": "查看配送进度",
        "traits": {
          "N": 0
        },
        "creative": {}
      },
      {
        "label": "想办法联系确认",
        "traits": {
          "N": 0
        },
        "creative": {}
      },
      {
        "label": "有点烦，但还是等着",
        "traits": {
          "N": 0.8
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 19,
    "kind": "creative",
    "prompt": "某天，你获得了一个能够自动生成表情包的机器。",
    "options": [
      {
        "label": "做一套万能回复",
        "traits": {},
        "creative": {
          "S": 0.65,
          "L": 0.35
        }
      },
      {
        "label": "记录自己的日常",
        "traits": {},
        "creative": {
          "T": 0.5,
          "S": 0.55
        }
      },
      {
        "label": "专门制作朋友的梗",
        "traits": {},
        "creative": {
          "T": 0.75,
          "P": 0.55
        }
      },
      {
        "label": "测试它到底能有多离谱",
        "traits": {},
        "creative": {
          "H": 0.9,
          "X": 0.8
        }
      }
    ]
  },
  {
    "id": 20,
    "kind": "trait",
    "prompt": "如果你的人生有一个「跳过」按钮，你最想用在哪里？",
    "options": [
      {
        "label": "重复性的琐事",
        "traits": {
          "E": 0
        },
        "creative": {}
      },
      {
        "label": "不必要的社交场合",
        "traits": {
          "E": -0.85
        },
        "creative": {}
      },
      {
        "label": "等待结果的过程",
        "traits": {
          "E": 0
        },
        "creative": {}
      },
      {
        "label": "不想跳过，看看会发生什么",
        "traits": {
          "E": 0
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 21,
    "kind": "trait",
    "prompt": "有人给了你一份完全没有说明书的拼装玩具。",
    "options": [
      {
        "label": "自己摸索",
        "traits": {
          "O": 0.5
        },
        "creative": {}
      },
      {
        "label": "找找教程",
        "traits": {
          "O": -0.25
        },
        "creative": {}
      },
      {
        "label": "随便拼一个新东西",
        "traits": {
          "O": 1
        },
        "creative": {}
      },
      {
        "label": "先放在一边",
        "traits": {
          "O": -0.7
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 22,
    "kind": "easter",
    "prompt": "如果你可以发明一个新的节日？",
    "options": [
      {
        "label": "全国睡觉日",
        "traits": {},
        "creative": {
          "L": -0.85,
          "D": 0.35
        }
      },
      {
        "label": "无计划探索日",
        "traits": {},
        "creative": {
          "P": 0.9,
          "L": 0.55
        }
      },
      {
        "label": "朋友见面日",
        "traits": {},
        "creative": {
          "T": 0.9
        }
      },
      {
        "label": "合法胡说八道日",
        "traits": {},
        "creative": {
          "H": 0.95,
          "X": 0.65
        }
      }
    ]
  },
  {
    "id": 23,
    "kind": "creative",
    "prompt": "你突然成为一个互联网表情包。",
    "options": [
      {
        "label": "面无表情",
        "traits": {},
        "creative": {
          "D": 0.85,
          "X": -0.65
        }
      },
      {
        "label": "默默观察",
        "traits": {},
        "creative": {
          "S": 0.6,
          "X": -0.35
        }
      },
      {
        "label": "笑得很大声",
        "traits": {},
        "creative": {
          "X": 1,
          "P": 0.5
        }
      },
      {
        "label": "不知道发生了什么",
        "traits": {},
        "creative": {
          "H": 0.6,
          "D": 0.45
        }
      }
    ]
  },
  {
    "id": 24,
    "kind": "easter",
    "prompt": "如果世界今天只允许你留下一个动作？",
    "options": [
      {
        "label": "挥手",
        "traits": {},
        "creative": {
          "T": 0.8,
          "X": 0.35
        }
      },
      {
        "label": "伸懒腰",
        "traits": {},
        "creative": {
          "L": -0.45,
          "P": 0.4
        }
      },
      {
        "label": "原地转圈",
        "traits": {},
        "creative": {
          "P": 0.95,
          "L": 0.7
        }
      },
      {
        "label": "安静地坐着",
        "traits": {},
        "creative": {
          "L": -0.9,
          "S": 0.6
        }
      }
    ]
  }
];
