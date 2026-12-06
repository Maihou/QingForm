export const questions = [
  {
    "id": 1,
    "kind": "creative",
    "prompt": "恭喜，你被资本选中出演一部80集微短剧。请挑选你的剧本。",
    "options": [
      {
        "label": "《重生之这次我一定及时保存》",
        "traits": {},
        "creative": {
          "D": 0.5,
          "S": 0.5,
          "L": -0.5
        }
      },
      {
        "label": "《全家读我心声后决定不再与我交流》",
        "traits": {},
        "creative": {
          "D": 1.0,
          "H": 1.0,
          "X": 0.5
        }
      },
      {
        "label": "《开局继承十亿，但支付密码忘了》",
        "traits": {},
        "creative": {
          "H": 1.0,
          "P": 1.0,
          "L": 0.6
        }
      },
      {
        "label": "《隐居三年，归来仍是群管理员》",
        "traits": {},
        "creative": {
          "D": 1,
          "H": 1.0
        }
      }
    ]
  },
  {
    "id": 2,
    "kind": "creative",
    "prompt": "假如你养了一只猫，它的名字更可能是：",
    "options": [
      {
        "label": "咪咪",
        "traits": {},
        "creative": {
          "T": 1,
          "P": -0.5
        }
      },
      {
        "label": "耄耋",
        "traits": {},
        "creative": {
          "H": 1,
          "P": 1
        }
      },
      {
        "label": "猫",
        "traits": {},
        "creative": {
          "D": 1,
          "S": 1,
          "X": -0.7
        }
      },
      {
        "label": "张处长",
        "traits": {},
        "creative": {
          "H": 1,
          "D": 1
        }
      }
    ]
  },
  {
    "id": 3,
    "kind": "trait",
    "prompt": "你发现一个完全陌生的网站，里面似乎藏着一些有趣的东西。",
    "options": [
      {
        "label": "通常关掉，继续原来的事情",
        "traits": {
          "O": -1
        },
        "creative": {}
      },
      {
        "label": "扫一眼，了解个大概",
        "traits": {
          "O": -0.33
        },
        "creative": {}
      },
      {
        "label": "点开几个感兴趣的页面",
        "traits": {
          "O": 0.33
        },
        "creative": {}
      },
      {
        "label": "已经打开十几个新页面，忘了怎么来的",
        "traits": {
          "O": 1
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 4,
    "kind": "creative",
    "prompt": "如果每个人头顶都有一行实时状态，你的头顶最常显示什么？",
    "options": [
      {
        "label": "正在思考一些并不重要的问题",
        "traits": {},
        "creative": {
          "S": 1.0,
          "D": 0.5,
          "L": -0.7
        }
      },
      {
        "label": "该用户暂未发现自己是用户",
        "traits": {},
        "creative": {
          "H": 1,
          "D": 1.0
        }
      },
      {
        "label": "表面正常，内部施工",
        "traits": {},
        "creative": {
          "S": 1.0,
          "X": -0.5,
          "L": 0.2
        }
      },
      {
        "label": "一切尽在掌握（掌握得不多）",
        "traits": {},
        "creative": {
          "D": 1.0,
          "P": 0.5,
          "X": 0.25
        }
      }
    ]
  },
  {
    "id": 5,
    "kind": "trait",
    "prompt": "你突然获得一个完全没有安排的下午。",
    "options": [
      {
        "label": "很想找人一起消磨时间",
        "traits": {
          "E": 1
        },
        "creative": {}
      },
      {
        "label": "可能约一位熟悉的朋友",
        "traits": {
          "E": 0.33
        },
        "creative": {}
      },
      {
        "label": "更愿意自己出门转转",
        "traits": {
          "E": -0.33
        },
        "creative": {}
      },
      {
        "label": "通常想独自待着",
        "traits": {
          "E": -1
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 6,
    "kind": "trait",
    "prompt": "朋友突然在群里说：「我悟了。」你通常会怎样参与这种闲聊？",
    "options": [
      {
        "label": "将群聊标为已读，尊重他的修行。",
        "traits": {
          "E": -1
        },
        "creative": {}
      },
      {
        "label": "偶尔看看大家在聊什么",
        "traits": {
          "E": -0.33
        },
        "creative": {}
      },
      {
        "label": "通常会接一句「细说」",
        "traits": {
          "E": 0.33
        },
        "creative": {}
      },
      {
        "label": "主动接话，还会把话题继续下去",
        "traits": {
          "E": 1
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 7,
    "kind": "trait",
    "prompt": "一件事情还有三天截止，但实际上五分钟就能做完。",
    "options": [
      {
        "label": "现在做掉",
        "traits": {
          "C": 1.0
        },
        "creative": {}
      },
      {
        "label": "安排一个时间再做",
        "traits": {
          "C": 0.5
        },
        "creative": {}
      },
      {
        "label": "想起来就做",
        "traits": {
          "C": -0.5
        },
        "creative": {}
      },
      {
        "label": "三天后，我将拥有一个非常充实的五分钟",
        "traits": {
          "C": -1.0
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 8,
    "kind": "creative",
    "prompt": "一块石头向你发送了好友申请。",
    "options": [
      {
        "label": "同意，看看它想干什么",
        "traits": {},
        "creative": {
          "P": 0.5,
          "H": 0.5,
          "L": 0.4
        }
      },
      {
        "label": "拒绝，没有与石头社交的需求",
        "traits": {},
        "creative": {
          "D": 1.0,
          "P": -0.8
        }
      },
      {
        "label": "查看它的朋友圈",
        "traits": {},
        "creative": {
          "S": 0.5,
          "P": 0.5,
          "L": -0.4
        }
      },
      {
        "label": "给它备注「石总」",
        "traits": {},
        "creative": {
          "H": 1.0,
          "D": 1.0,
          "X": 0.4
        }
      }
    ]
  },
  {
    "id": 9,
    "kind": "trait",
    "prompt": "你在一个聚会上几乎不认识任何人。半小时后，你大概率正在：",
    "options": [
      {
        "label": "和几个新认识的人聊天",
        "traits": {
          "E": 1.0
        },
        "creative": {}
      },
      {
        "label": "听别人说话，偶尔加入",
        "traits": {
          "E": 0.25
        },
        "creative": {}
      },
      {
        "label": "研究桌上的食物",
        "traits": {
          "E": -0.5
        },
        "creative": {}
      },
      {
        "label": "思考如何自然地消失",
        "traits": {
          "E": -1.0
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 10,
    "kind": "trait",
    "prompt": "你收到一份没有说明书的拼装玩具。",
    "options": [
      {
        "label": "随便拼一个前所未有的东西",
        "traits": {
          "O": 1
        },
        "creative": {}
      },
      {
        "label": "愿意根据零件自己推理",
        "traits": {
          "O": 0.33
        },
        "creative": {}
      },
      {
        "label": "找到教程后按自己的节奏做",
        "traits": {
          "O": -0.33
        },
        "creative": {}
      },
      {
        "label": "更希望找到熟悉的拼法",
        "traits": {
          "O": -1
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 11,
    "kind": "creative",
    "prompt": "AI 统治世界的第一天，你被分配了一台专属机器人。你说的第一句话是？",
    "options": [
      {
        "label": "你能不能先解释一下目前的情况？",
        "traits": {},
        "creative": {
          "S": 0.7
        }
      },
      {
        "label": "来都来了，帮我把地拖了。",
        "traits": {},
        "creative": {
          "D": 0.5,
          "X": -0.5
        }
      },
      {
        "label": "你们那边有五险一金吗？",
        "traits": {},
        "creative": {
          "H": 1.0,
          "D": 0.7
        }
      },
      {
        "label": "你好，我也是机器人。",
        "traits": {},
        "creative": {
          "H": 1.0,
          "P": 1.0,
          "X": 0.8
        }
      }
    ]
  },
  {
    "id": 12,
    "kind": "trait",
    "prompt": "期待了很久的一项安排突然取消了。",
    "options": [
      {
        "label": "稍微失望，继续过自己的生活",
        "traits": {
          "N": -1.0
        },
        "creative": {}
      },
      {
        "label": "立刻寻找新的安排",
        "traits": {
          "N": -0.5
        },
        "creative": {}
      },
      {
        "label": "可能需要一点时间消化",
        "traits": {
          "N": 0.5
        },
        "creative": {}
      },
      {
        "label": "反复想起这件事，暂时不太想做别的",
        "traits": {
          "N": 1.0
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 13,
    "kind": "trait",
    "prompt": "多人合作游戏里，队友的进度比预期慢了一点。",
    "options": [
      {
        "label": "通常会一起调整节奏，尽量让大家跟上",
        "traits": {
          "A": 1
        },
        "creative": {}
      },
      {
        "label": "主动问对方需不需要帮助",
        "traits": {
          "A": 0.33
        },
        "creative": {}
      },
      {
        "label": "完成自己的部分后再看看",
        "traits": {
          "A": -0.33
        },
        "creative": {}
      },
      {
        "label": "先按自己的节奏完成任务",
        "traits": {
          "A": -1
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 14,
    "kind": "trait",
    "prompt": "凌晨两点，你突然对一个完全陌生的领域产生了兴趣。",
    "options": [
      {
        "label": "知道有这回事就够了",
        "traits": {
          "O": -1
        },
        "creative": {}
      },
      {
        "label": "收藏一篇资料，有空看看",
        "traits": {
          "O": -0.33
        },
        "creative": {}
      },
      {
        "label": "会顺着问题继续研究",
        "traits": {
          "O": 0.33
        },
        "creative": {}
      },
      {
        "label": "三小时后成为该领域的民间专家",
        "traits": {
          "O": 1
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 15,
    "kind": "trait",
    "prompt": "朋友兴致勃勃地给你展示了一个你觉得很一般的作品。",
    "options": [
      {
        "label": "主要说自己的真实看法",
        "traits": {
          "A": -1
        },
        "creative": {}
      },
      {
        "label": "简单回应，再聊别的",
        "traits": {
          "A": -0.33
        },
        "creative": {}
      },
      {
        "label": "先问他喜欢的部分，再谈自己的看法",
        "traits": {
          "A": 0.33
        },
        "creative": {}
      },
      {
        "label": "认真理解他为什么喜欢它",
        "traits": {
          "A": 1
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 16,
    "kind": "creative",
    "prompt": "如果可以获得一项超能力，但预算明显不足，你选哪个？",
    "options": [
      {
        "label": "瞬移，但只能移动两厘米",
        "traits": {},
        "creative": {
          "H": 0.75,
          "P": 0.5,
          "L": 0.6
        }
      },
      {
        "label": "读心，但只能读自己的",
        "traits": {},
        "creative": {
          "S": 1,
          "X": -0.5
        }
      },
      {
        "label": "预知明天的星期几",
        "traits": {},
        "creative": {
          "D": 1,
          "L": -0.6
        }
      },
      {
        "label": "与所有办公椅建立精神联系",
        "traits": {},
        "creative": {
          "H": 1,
          "P": 1.0,
          "X": 1
        }
      }
    ]
  },
  {
    "id": 17,
    "kind": "trait",
    "prompt": "发出一条普通消息后，你发现自己打错了一个字。对方已经看到了。",
    "options": [
      {
        "label": "脑内已经开始重播这段小插曲",
        "traits": {
          "N": 1
        },
        "creative": {}
      },
      {
        "label": "过一会儿还会想起这件事",
        "traits": {
          "N": 0.5
        },
        "creative": {}
      },
      {
        "label": "补发一个更正，然后继续做事",
        "traits": {
          "N": -0.5
        },
        "creative": {}
      },
      {
        "label": "无所谓，能看懂就行",
        "traits": {
          "N": -1
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 18,
    "kind": "trait",
    "prompt": "你有一个永远不必向别人展示的杂物抽屉。它更可能是？",
    "options": [
      {
        "label": "一个独立于现有文明的生态系统",
        "traits": {
          "C": -1
        },
        "creative": {}
      },
      {
        "label": "东西能找到就行",
        "traits": {
          "C": -0.33
        },
        "creative": {}
      },
      {
        "label": "大致按用途归类",
        "traits": {
          "C": 0.33
        },
        "creative": {}
      },
      {
        "label": "每样东西都有自己的位置",
        "traits": {
          "C": 1
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 19,
    "kind": "trait",
    "prompt": "你很喜欢的小众作品突然爆火，原来熟悉的讨论环境变了。你通常会？",
    "options": [
      {
        "label": "很快适应，照常享受作品",
        "traits": {
          "N": -1
        },
        "creative": {}
      },
      {
        "label": "有点不习惯，但很快过去",
        "traits": {
          "N": -0.5
        },
        "creative": {}
      },
      {
        "label": "会在意一阵子",
        "traits": {
          "N": 0.5
        },
        "creative": {}
      },
      {
        "label": "经常想起以前的氛围，需要时间适应",
        "traits": {
          "N": 1
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 20,
    "kind": "trait",
    "prompt": "你和朋友对一件小事看法不同，双方都没有明显利害冲突。",
    "options": [
      {
        "label": "倾向一起找个双方都接受的办法",
        "traits": {
          "A": 1
        },
        "creative": {}
      },
      {
        "label": "愿意听听对方的理由",
        "traits": {
          "A": 0.33
        },
        "creative": {}
      },
      {
        "label": "各自保留意见，继续做事",
        "traits": {
          "A": -0.33
        },
        "creative": {}
      },
      {
        "label": "倾向先坚持自己的安排",
        "traits": {
          "A": -1
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 21,
    "kind": "trait",
    "prompt": "你做的东西出现一个不影响使用的小瑕疵。你通常怎样处理？",
    "options": [
      {
        "label": "这个不是瑕疵，这是设计语言",
        "traits": {
          "C": -1
        },
        "creative": {}
      },
      {
        "label": "不影响使用就先放着",
        "traits": {
          "C": -0.33
        },
        "creative": {}
      },
      {
        "label": "记下来，之后统一处理",
        "traits": {
          "C": 0.33
        },
        "creative": {}
      },
      {
        "label": "习惯现在就把它修好",
        "traits": {
          "C": 1
        },
        "creative": {}
      }
    ]
  },
  {
    "id": 22,
    "kind": "creative",
    "prompt": "如果你突然成为一个互联网表情包，你更愿意承担什么职能？",
    "options": [
      {
        "label": "替大家表达无语",
        "traits": {},
        "creative": {
          "D": 1.0,
          "X": -0.3
        }
      },
      {
        "label": "让尴尬的聊天重新运转",
        "traits": {},
        "creative": {
          "T": 1.0,
          "P": 0.5,
          "X": 0.6
        }
      },
      {
        "label": "出现在所有不该出现的地方",
        "traits": {},
        "creative": {
          "H": 1.0,
          "P": 1.0,
          "X": 1,
          "L": 1
        }
      },
      {
        "label": "什么也不干，静静地看着大家",
        "traits": {},
        "creative": {
          "S": 1.0,
          "D": 0.5,
          "X": -1,
          "L": -1
        }
      }
    ]
  },
  {
    "id": 23,
    "kind": "creative",
    "prompt": "如果你的自传出版了，你希望书腰上印着哪一句推荐语？",
    "options": [
      {
        "label": "此人对世界保持着过量的好奇",
        "traits": {},
        "creative": {
          "S": 0.5,
          "X": 0.5
        }
      },
      {
        "label": "情节严谨，偶尔失控",
        "traits": {},
        "creative": {
          "D": 0.5,
          "P": 0.5,
          "L": 0.3
        }
      },
      {
        "label": "作者本人也未能理解本书",
        "traits": {},
        "creative": {
          "H": 1.0,
          "S": 0.5,
          "X": 0.4
        }
      },
      {
        "label": "经核实，确实活过",
        "traits": {},
        "creative": {
          "D": 1.0,
          "H": 0.5,
          "X": -0.8
        }
      }
    ]
  },
  {
    "id": 24,
    "kind": "creative",
    "prompt": "最后一个问题。假如宇宙允许你保留一样东西，你会留下什么？",
    "options": [
      {
        "label": "尚未发生的可能性",
        "traits": {},
        "creative": {
          "S": 1,
          "P": 0.5,
          "L": 0.5
        }
      },
      {
        "label": "属于自己的生活秩序",
        "traits": {},
        "creative": {
          "D": 0.5,
          "P": -0.6,
          "L": -0.5
        }
      },
      {
        "label": "与其他人产生过的连接",
        "traits": {},
        "creative": {
          "T": 1
        }
      },
      {
        "label": "一些无法被解释，但很有意思的东西",
        "traits": {},
        "creative": {
          "H": 1.0,
          "P": 1.0,
          "X": 0.5,
          "L": 0.7
        }
      }
    ]
  }
];
