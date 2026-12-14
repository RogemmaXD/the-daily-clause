/* ---------- Cambridge C1 Advanced content for Rush ----------
   Gap pools: ___ marks the gap and the first option is always the right one. */

/* Word formation, like Use of English Part 3: the stem word is in capitals */
const MG_FORM = [
  { s: 'The ___ of the new rules caused a lot of confusion.', w: 'INTRODUCE', o: ['introduction', 'introducing', 'introducement'] },
  { s: 'Her ___ to detail is what makes her such a good editor.', w: 'ATTEND', o: ['attention', 'attendance', 'attentiveness'] },
  { s: 'The plan was criticised as completely ___.', w: 'REALITY', o: ['unrealistic', 'unreal', 'irrealistic'] },
  { s: 'There has been a ___ increase in prices this year.', w: 'DRAMA', o: ['dramatic', 'dramatical', 'dramatised'] },
  { s: 'The museum offers free ___ on Sundays.', w: 'ADMIT', o: ['admission', 'admittance', 'admitting'] },
  { s: 'His ___ to accept the offer surprised everyone.', w: 'WILLING', o: ['unwillingness', 'unwilling', 'dewillingness'] },
  { s: 'The results were ___ different from what we expected.', w: 'SIGNIFY', o: ['significantly', 'significatively', 'signifyingly'] },
  { s: 'Scientists warn of the ___ effects of plastic on sea life.', w: 'HARM', o: ['harmful', 'harmless', 'harming'] },
  { s: 'The film was a huge ___ at the box office.', w: 'DISAPPOINT', o: ['disappointment', 'disappointing', 'disappointance'] },
  { s: 'Most experts agree on the ___ of early education.', w: 'IMPORTANT', o: ['importance', 'importancy', 'importantness'] },
  { s: 'The instructions were so ___ that nobody understood them.', w: 'LEAD', o: ['misleading', 'unleading', 'leaded'] },
  { s: 'She spoke ___ about her years abroad.', w: 'ENTHUSIASM', o: ['enthusiastically', 'enthusiastic', 'enthusiasm'] },
  { s: 'Regular exercise can ___ the risk of heart disease.', w: 'LOW', o: ['lower', 'lowen', 'enlow'] },
  { s: 'The company is looking for ___ candidates with C1 English.', w: 'SUIT', o: ['suitable', 'suited', 'suiting'] },
  { s: 'Their ___ lasted more than forty years.', w: 'FRIEND', o: ['friendship', 'friendliness', 'friendhood'] },
  { s: 'The decision was taken ___, without a single vote against.', w: 'UNANIMOUS', o: ['unanimously', 'unanimous', 'unanimity'] },
  { s: 'There is no ___ that the bridge is safe.', w: 'CERTAIN', o: ['certainty', 'certainness', 'certainity'] },
  { s: 'The town has become increasingly ___ for young families.', w: 'AFFORD', o: ['unaffordable', 'unafforded', 'affordless'] }
];

/* Collocations and fixed phrases, like Use of English Part 1 */
const MG_COLLOC = [
  { s: 'We need to ___ a decision by Friday.', o: ['make', 'do', 'take'] },
  { s: 'The new law will ___ into effect next month.', o: ['come', 'go', 'get'] },
  { s: 'She ___ a lot of attention to grammar.', o: ['pays', 'gives', 'makes'] },
  { s: 'The film ___ a lasting impression on me.', o: ['made', 'did', 'put'] },
  { s: 'Could you ___ an eye on my bag for a minute?', o: ['keep', 'hold', 'put'] },
  { s: 'He ___ no effort to hide his anger.', o: ['made', 'did', 'took'] },
  { s: 'Please ___ into account the time difference.', o: ['take', 'bring', 'have'] },
  { s: 'The price rise came as a ___ surprise.', o: ['complete', 'full', 'whole'] },
  { s: 'It is an ___ secret that he wants the job.', o: ['open', 'public', 'known'] },
  { s: 'They are ___ aware of the risks.', o: ['fully', 'strongly', 'heavily'] },
  { s: 'There is a ___ chance that it will rain.', o: ['slim', 'thin', 'narrow'] },
  { s: 'Smoking is ___ prohibited inside the building.', o: ['strictly', 'severely', 'harshly'] },
  { s: 'The meeting ___ place in the main hall.', o: ['took', 'had', 'made'] },
  { s: 'I could not ___ the temptation to look.', o: ['resist', 'refuse', 'deny'] },
  { s: 'The two reports are ___ different.', o: ['vastly', 'highly', 'deeply'] },
  { s: 'She has a ___ command of English.', o: ['thorough', 'deep', 'wide'] },
  { s: 'The team ___ a narrow escape from defeat.', o: ['had', 'made', 'got'] },
  { s: 'We are ___ out of time, so let us finish.', o: ['running', 'getting', 'going'] }
];

/* Inversion after negative and limiting adverbials */
const MG_INVERT = [
  { s: 'Never ___ such a beautiful sunset.', o: ['have I seen', 'I have seen', 'I saw'] },
  { s: 'Not only ___ late, but he also forgot the tickets.', o: ['was he', 'he was', 'he did'] },
  { s: 'Hardly ___ arrived when it started to rain.', o: ['had we', 'we had', 'did we'] },
  { s: 'Little ___ that the plan would fail.', o: ['did they know', 'they knew', 'knew they'] },
  { s: 'Under no circumstances ___ open this door.', o: ['should you', 'you should', 'you must'] },
  { s: 'Only later ___ how serious it was.', o: ['did I realise', 'I realised', 'I did realise'] },
  { s: 'No sooner ___ the house than the phone rang.', o: ['had she left', 'she had left', 'did she leave'] },
  { s: 'Rarely ___ so much rain in July.', o: ['do we get', 'we get', 'we do get'] },
  { s: 'Not until the end ___ the truth.', o: ['did we learn', 'we learned', 'we did learn'] },
  { s: '___ known, I would have helped.', o: ['Had I', 'If I', 'Did I'] },
  { s: '___ you need anything, just call me.', o: ['Should', 'Would', 'Had'] },
  { s: 'Only by working together ___ succeed.', o: ['can we', 'we can', 'we could'] },
  { s: 'At no time ___ in any danger.', o: ['were the children', 'the children were', 'the children had'] },
  { s: 'Seldom ___ such a talented student.', o: ['have I met', 'I have met', 'I met'] },
  { s: 'So tired ___ that she fell asleep at once.', o: ['was she', 'she was', 'she did'] },
  { s: 'Scarcely ___ begun when the lights went out.', o: ['had the show', 'the show had', 'did the show'] }
];

/* Phrasal verbs that C1 texts use a lot */
const MG_PHRASAL = [
  { s: 'The match was ___ because of the storm.', o: ['called off', 'called up', 'called out'] },
  { s: 'I cannot ___ his rudeness any longer.', o: ['put up with', 'put off', 'put down to'] },
  { s: 'The meeting has been ___ until next week.', o: ['put off', 'put away', 'put out'] },
  { s: 'She ___ her grandmother: same eyes, same smile.', o: ['takes after', 'takes over', 'takes up'] },
  { s: 'We have ___ milk. Can you buy some?', o: ['run out of', 'run into', 'run over'] },
  { s: 'The police are ___ the cause of the fire.', o: ['looking into', 'looking after', 'looking up to'] },
  { s: 'It took him months to ___ the flu.', o: ['get over', 'get by', 'get through to'] },
  { s: 'The story he told us was completely ___.', o: ['made up', 'made out', 'made over'] },
  { s: 'Can you ___ what the sign says from here?', o: ['make out', 'make up', 'make for'] },
  { s: 'The company ___ two hundred workers last year.', o: ['laid off', 'laid out', 'laid down'] },
  { s: 'Several problems ___ during the project.', o: ['cropped up', 'cropped out', 'cropped in'] },
  { s: 'Do not ___ now. You are nearly there.', o: ['give up', 'give in to', 'give away'] },
  { s: 'The teacher ___ the answers with the class.', o: ['went over', 'went off', 'went down'] },
  { s: 'I ___ an old friend at the station.', o: ['ran into', 'ran over', 'ran out'] },
  { s: 'We need to ___ a solution before Monday.', o: ['come up with', 'come down with', 'come across as'] },
  { s: 'The new teacher ___ the class on her first day.', o: ['took over', 'took after', 'took in'] }
];

/* Linkers and discourse markers */
const MG_LINK = [
  { s: '___ the heavy rain, the match went ahead.', o: ['Despite', 'Although', 'However'] },
  { s: '___ it was late, we kept working.', o: ['Although', 'Despite', 'In spite of'] },
  { s: 'The hotel was expensive. ___, it was worth it.', o: ['Nevertheless', 'Despite', 'Whereas'] },
  { s: 'Take a map ___ you get lost.', o: ['in case', 'unless', 'so that'] },
  { s: 'You will not pass ___ you study harder.', o: ['unless', 'if', 'provided'] },
  { s: 'She left early ___ to miss the traffic.', o: ['so as', 'so that', 'in order that'] },
  { s: 'I will lend you the car ___ you drive carefully.', o: ['provided that', 'unless', 'in case'] },
  { s: 'Tom loves jazz, ___ his sister prefers rock.', o: ['whereas', 'despite', 'otherwise'] },
  { s: '___ to the report, sales fell by 10%.', o: ['According', 'Regarding', 'Owing'] },
  { s: 'The flight was cancelled ___ the bad weather.', o: ['because of', 'because', 'despite'] },
  { s: 'Hurry up, ___ we will miss the bus.', o: ['otherwise', 'unless', 'whereas'] },
  { s: '___ having no experience, she got the job.', o: ['Despite', 'Although', 'Even though'] },
  { s: 'He is clever. ___, he is very hard-working.', o: ['Moreover', 'Whereas', 'Despite'] },
  { s: '___ the cost, the project is a good idea.', o: ['Leaving aside', 'Even though', 'Although'] },
  { s: 'He spoke slowly ___ everyone could follow.', o: ['so that', 'so as', 'in order to'] },
  { s: '___ you have finished, hand in your paper.', o: ['Once', 'Unless', 'Despite'] }
];

/* Conditionals, wishes and hypothetical meaning */
const MG_COND = [
  { s: 'If I ___ harder at school, I would be a doctor now.', o: ['had studied', 'studied', 'would study'] },
  { s: 'I wish I ___ so much money last weekend.', o: ['had not spent', 'did not spend', 'would not spend'] },
  { s: 'It is high time we ___ home.', o: ['went', 'go', 'will go'] },
  { s: 'If only you ___ stop interrupting me.', o: ['would', 'will', 'had'] },
  { s: 'I would rather you ___ smoke in here.', o: ['did not', 'do not', 'would not'] },
  { s: '___ for your help, I would have failed.', o: ['But', 'Except', 'Unless'] },
  { s: 'If she were here, she ___ know what to do.', o: ['would', 'will', 'had'] },
  { s: 'Suppose you ___ the lottery. What would you do?', o: ['won', 'win', 'will win'] },
  { s: 'I wish I ___ speak Japanese.', o: ['could', 'can', 'will'] },
  { s: 'If he had taken the job, he ___ in Paris now.', o: ['would be living', 'would have lived', 'will live'] },
  { s: 'You can borrow it as long as you ___ it back.', o: ['bring', 'would bring', 'will have brought'] },
  { s: 'If it ___ not for the rain, we could go out.', o: ['were', 'was being', 'had'] },
  { s: 'I would have called you if I ___ your number.', o: ['had known', 'knew', 'would know'] },
  { s: 'She talks as if she ___ the boss.', o: ['were', 'is being', 'has been'] },
  { s: 'Without your advice, I ___ the wrong flat.', o: ['would have rented', 'would rent', 'had rented'] },
  { s: 'Unless the weather ___, the race will be cancelled.', o: ['improves', 'will improve', 'improved'] }
];

/* Key word transformation, like Use of English Part 4:
   a = first sentence, k = key word, s = second sentence with the gap, o = gap fillers, first is right */
const MG_KEY = [
  { a: 'I have never seen such a good film.', k: 'EVER', s: 'It is the best film ___.', o: ['I have ever seen', 'I ever have seen', 'that I ever saw it'] },
  { a: 'They say the castle is haunted.', k: 'SAID', s: 'The castle ___ haunted.', o: ['is said to be', 'is said being', 'says to be'] },
  { a: 'It was not necessary for you to bring food.', k: 'NEED', s: 'You ___ food.', o: ['need not have brought', 'did not need bring', 'need not to bring'] },
  { a: 'I regret not studying harder.', k: 'WISH', s: 'I ___ harder.', o: ['wish I had studied', 'wish I studied', 'wish I would study'] },
  { a: 'He was too tired to finish the essay.', k: 'SO', s: 'He was ___ not finish the essay.', o: ['so tired that he could', 'so tired he can', 'so much tired that he did'] },
  { a: 'Someone is repairing my car at the moment.', k: 'HAVING', s: 'I am ___ at the moment.', o: ['having my car repaired', 'having repaired my car', 'having my car repair'] },
  { a: 'It is possible that she missed the train.', k: 'MAY', s: 'She ___ the train.', o: ['may have missed', 'may missed', 'may be missing'] },
  { a: 'Nobody told me about the change of plan.', k: 'INFORMED', s: 'I ___ the change of plan.', o: ['was not informed about', 'was not informed', 'did not inform about'] },
  { a: 'The concert was cancelled because of the storm.', k: 'DUE', s: 'The concert was cancelled ___ storm.', o: ['due to the', 'due of the', 'due the'] },
  { a: 'I did not expect the exam to be so easy.', k: 'EASIER', s: 'The exam was ___ expected.', o: ['much easier than I had', 'easier that I', 'more easier than I'] },
  { a: 'She started learning Italian three years ago.', k: 'BEEN', s: 'She ___ for three years.', o: ['has been learning Italian', 'has been learnt Italian', 'is been learning Italian'] },
  { a: '“Why don’t we take a taxi?” said Ana.', k: 'SUGGESTED', s: 'Ana ___ a taxi.', o: ['suggested taking', 'suggested to take', 'suggested us to take'] },
  { a: 'It was a mistake to sell the house.', k: 'SHOULD', s: 'We ___ the house.', o: ['should not have sold', 'should not sell', 'should not had sold'] },
  { a: 'He finds it hard to get up early.', k: 'USED', s: 'He is not ___ early.', o: ['used to getting up', 'used to get up', 'use to getting up'] },
  { a: 'I only realised my mistake when I got home.', k: 'UNTIL', s: 'I did not realise my mistake ___ home.', o: ['until I got', 'until I had got not', 'until got I'] },
  { a: 'The film was so boring that we left early.', k: 'SUCH', s: 'It was ___ that we left early.', o: ['such a boring film', 'such boring film', 'so a boring film'] }
];

/* C1 additions to the older pools */
MG_SWAT.push(
  { text: 'Hardly|*I*|had|sat|down|when|the|phone|rang|.', fix: 'Hardly had I sat down when the phone rang.' },
  { text: 'I|wish|I|*didn’t*|said|that|yesterday|.', fix: 'I wish I hadn’t said that yesterday.' },
  { text: 'It|is|high|time|we|*leave*|.', fix: 'It is high time we left.' },
  { text: 'She|is|used|to|*work*|at|night|.', fix: 'She is used to working at night.' },
  { text: 'Despite|*of*|the|rain|,|we|went|out|.', fix: 'Despite the rain, we went out.' },
  { text: 'He|denied|*to*|breaking|the|window|.', fix: 'He denied breaking the window.' },
  { text: 'I|look|forward|to|*hear*|from|you|.', fix: 'I look forward to hearing from you.' },
  { text: 'Not|only|*she*|sings|,|but|she|also|dances|.', fix: 'Not only does she sing, but she also dances.' },
  { text: 'The|number|of|students|*have*|doubled|.', fix: 'The number of students has doubled.' }
);
MG_STAMP.push(
  { s: 'Had I known about the party, I would have come.', ok: true },
  { s: 'Under no circumstances you should leave the room.', ok: false, fix: 'Under no circumstances should you leave the room.' },
  { s: 'I would rather you didn’t tell anyone.', ok: true },
  { s: 'She suggested me to apply for the job.', ok: false, fix: 'She suggested that I apply for the job.' },
  { s: 'The house is believed to have been built in 1850.', ok: true },
  { s: 'He avoided to answer the question.', ok: false, fix: 'He avoided answering the question.' },
  { s: 'Little did we know what was about to happen.', ok: true },
  { s: 'If I would have known, I would have told you.', ok: false, fix: 'If I had known, I would have told you.' },
  { s: 'Were it not for her help, we would be lost.', ok: true },
  { s: 'Despite she was tired, she kept running.', ok: false, fix: 'Although she was tired, she kept running.' },
  { s: 'You needn’t have bought flowers, but thank you.', ok: true },
  { s: 'The report must be finished until Friday.', ok: false, fix: 'The report must be finished by Friday.' }
);
MG_PLUG.push(
  { s: 'The results are expected ___ announced tomorrow.', o: ['to be', 'being', 'be'] },
  { s: 'She is thought to ___ left the country.', o: ['have', 'had', 'has'] },
  { s: 'The documents need ___ before Monday.', o: ['signing', 'sign', 'signed'] },
  { s: 'He got his passport ___ at the airport.', o: ['stolen', 'steal', 'stealing'] },
  { s: 'It ___ be argued that the plan is too risky.', o: ['could', 'would', 'should have'] },
  { s: 'By next June, the bridge will have ___ finished.', o: ['been', 'being', 'be'] }
);
MG_TRAIN.push(
  { s: 'By 2030, they [will have built] the new line.', o: ['Future Perfect Simple', 'Future Continuous'] },
  { s: 'She was tired because she [had been running].', o: ['Past Perfect Continuous', 'Present Perfect Continuous'] },
  { s: 'This time next week, we [will be lying] on a beach.', o: ['Future Continuous', 'Future Perfect Continuous'] },
  { s: 'By June, I [will have been working] here for ten years.', o: ['Future Perfect Continuous', 'Future Perfect Simple'] }
);
MG_ODD.push(
  { w: ['notwithstanding', 'throughout', 'beneath', 'whereas'], why: '<b>Whereas</b> is a conjunction; the others are prepositions.' },
  { w: ['seldom', 'scarcely', 'hardly', 'scarce'], why: '<b>Scarce</b> is an adjective; the others are adverbs.' },
  { w: ['dilemma', 'outcome', 'drawback', 'thorough'], why: '<b>Thorough</b> is an adjective; the others are nouns.' },
  { w: ['undermine', 'overcome', 'withstand', 'overall'], why: '<b>Overall</b> is an adjective or adverb; the others are verbs.' }
);
MG_SORT.push(
  { s: 'The suspect is believed to have fled the country.', passive: true },
  { s: 'The winners will have been announced by noon.', passive: true },
  { s: 'The committee has rejected the proposal.', passive: false },
  { s: 'The museum attracts thousands of visitors.', passive: false }
);
MG_ORDER.push(
  ['Never', 'have I', 'felt', 'so proud'], ['Had I', 'known,', 'I would', 'have called'],
  ['The house', 'is said', 'to have been', 'built in 1700'], ['It is', 'high time', 'we', 'left'],
  ['I would rather', 'you', 'did not', 'tell her'], ['Not only', 'did she', 'win', 'the race']
);
MG_AGREE.push(
  { s: 'Neither the teacher nor the students ___ ready.', o: ['were', 'was'] },
  { s: 'The police ___ investigating the case.', o: ['are', 'is'] },
  { s: 'Economics ___ a popular degree.', o: ['is', 'are'] },
  { s: 'A number of problems ___ been reported.', o: ['have', 'has'] }
);
