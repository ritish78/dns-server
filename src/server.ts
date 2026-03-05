import * as dgram from "dgram";
import DNSHeader, { ResponseCode } from "./dns/header";
import DNSQuestion from "./dns/question";
import DNSAnswer, { IDNSAnswer } from "./dns/answer";

const udpSocket: dgram.Socket = dgram.createSocket("udp4");
udpSocket.bind(2053, "127.0.0.1");

udpSocket.on("message", (data: Buffer, remoteAddress: dgram.RemoteInfo) => {
  try {
    console.log(`[${Date.now()}] - Received data from ${remoteAddress.address}:${remoteAddress.port}`);

    const parsedHeader = DNSHeader.decode(data);
    const { questions: parsedQuestions, offset } = DNSQuestion.decode(data, 12);

    const header = DNSHeader.encode({
      id: parsedHeader.id,
      qr: 1,
      opcode: parsedHeader.opcode,
      aa: parsedHeader.aa,
      tc: parsedHeader.tc,
      rd: parsedHeader.rd,
      ra: parsedHeader.ra,
      z: parsedHeader.z,
      rcode: parsedHeader.opcode !== 0 ? ResponseCode.NOT_IMPLEMENTED : ResponseCode.NO_ERROR,
      qdcount: parsedQuestions.length,
      ancount: parsedQuestions.length,
      nscount: parsedHeader.nscount,
      arcount: parsedHeader.arcount,
    });

    const question = DNSQuestion.encode(parsedQuestions);

    const parsedAnswers: IDNSAnswer[] = parsedQuestions.map((question) => ({
      name: question.name,
      className: question.dnsClass,
      type: question.type,
      ttl: 60,
      data: "\x08\x08\x08\x08",
    }));

    const answer = DNSAnswer.encode(parsedAnswers);

    const response = Buffer.concat([header, question, answer]);

    udpSocket.send(response, remoteAddress.port, remoteAddress.address);
  } catch (error) {
    console.log("Error occurred while sending data: ", error);
  }
});
